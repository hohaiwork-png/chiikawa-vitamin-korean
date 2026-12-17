import type {
  BadgeDefinition,
  DailyQuest,
  SrsCardState,
  UserProgressState,
} from '../types/curriculum';

export type SrsRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export function createInitialSrsCard(cardId: string, now = Date.now()): SrsCardState {
  return {
    cardId,
    reps: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    lapses: 0,
    dueAt: now,
  };
}

/**
 * Enhanced SM-2 / FSRS-style 4-button spaced repetition scheduler.
 * Returns updated card state + human-readable Vietnamese next interval preview.
 */
export function scheduleSrsCard(
  current: SrsCardState | undefined,
  cardId: string,
  rating: SrsRating,
  now = Date.now(),
): SrsCardState {
  const prev = current || createInitialSrsCard(cardId, now);
  let { reps, intervalDays, easeFactor, lapses } = prev;
  let dueAt = now;

  if (rating === 1) {
    // Again: reset short-term learning step to 10 minutes
    reps = 0;
    lapses += 1;
    intervalDays = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    dueAt = now + 10 * MINUTE_MS;
  } else if (rating === 2) {
    // Hard: modest growth (12h on first rep, 1.2x afterward)
    if (reps === 0) {
      intervalDays = 0.5;
      reps = 1;
    } else {
      intervalDays = Math.max(1, Number((intervalDays * 1.2).toFixed(1)));
      reps += 1;
    }
    easeFactor = Math.max(1.3, easeFactor - 0.12);
    dueAt = now + Math.round(intervalDays * DAY_MS);
  } else if (rating === 3) {
    // Good: standard SM-2 progression (1d -> 4d -> interval * ease)
    if (reps === 0) {
      intervalDays = 1;
    } else if (reps === 1) {
      intervalDays = 4;
    } else {
      intervalDays = Math.max(2, Math.round(intervalDays * easeFactor));
    }
    reps += 1;
    dueAt = now + intervalDays * DAY_MS;
  } else {
    // Easy: accelerated jump (3d -> 7d -> interval * ease * 1.3)
    if (reps === 0) {
      intervalDays = 3;
    } else if (reps === 1) {
      intervalDays = 7;
    } else {
      intervalDays = Math.max(4, Math.round(intervalDays * easeFactor * 1.3));
    }
    reps += 1;
    easeFactor = Math.min(3.0, Number((easeFactor + 0.15).toFixed(2)));
    dueAt = now + intervalDays * DAY_MS;
  }

  return {
    cardId,
    reps,
    intervalDays,
    easeFactor,
    lapses,
    dueAt,
    lastReviewedAt: now,
  };
}

export function previewIntervalLabel(
  current: SrsCardState | undefined,
  cardId: string,
  rating: SrsRating,
  now = Date.now(),
): string {
  const next = scheduleSrsCard(current, cardId, rating, now);
  const diffMin = Math.round((next.dueAt - now) / MINUTE_MS);
  if (diffMin < 60) return `${diffMin} phút`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ`;
  return `${Math.round(diffHours / 24)} ngày`;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getIsoWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / DAY_MS + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function diffCalendarDays(fromDateKey: string, toDateKey: string): number {
  const [fy, fm, fd] = fromDateKey.split('-').map(Number);
  const [ty, tm, td] = toDateKey.split('-').map(Number);
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.round((b - a) / DAY_MS);
}

export function createDailyQuests(dateKey: string): DailyQuest[] {
  return [
    {
      id: `q-roleplay-${dateKey}`,
      title: 'Phản xạ nói đời thực',
      description: 'Hoàn thành 1 lượt hội thoại Roleplay (hoặc Output Nói)',
      metric: 'roleplay',
      target: 1,
      progress: 0,
      rewardXp: 25,
      claimed: false,
    },
    {
      id: `q-canvas-${dateKey}`,
      title: 'Luyện nét chữ Hangul',
      description: 'Viết tay 3 từ/âm tiết trên bảng Canvas thông minh',
      metric: 'canvas',
      target: 3,
      progress: 0,
      rewardXp: 20,
      claimed: false,
    },
    {
      id: `q-srs-${dateKey}`,
      title: 'Củng cố trí nhớ SRS',
      description: 'Ôn tập 5 thẻ từ vựng SRS (mục tiêu 15 phút/ngày)',
      metric: 'srs',
      target: 5,
      progress: 0,
      rewardXp: 25,
      claimed: false,
    },
  ];
}

/**
 * Reconciles calendar-based Streak & weekly Streak Freeze when the learner studies today.
 */
export function recordStudyActivity(
  state: UserProgressState,
  today = new Date(),
): {
  nextState: UserProgressState;
  freezeUsed: boolean;
  streakIncremented: boolean;
} {
  const todayKey = getLocalDateKey(today);
  const weekKey = getIsoWeekKey(today);

  let { streak, bestStreak, streakFreezes, lastStudyDate, lastFreezeGrantWeek } = state;
  let freezeUsed = false;
  let streakIncremented = false;

  // Weekly Streak Freeze refill (up to max 2 freezes stored)
  if (lastFreezeGrantWeek !== weekKey) {
    streakFreezes = Math.min(2, Math.max(1, streakFreezes + (lastFreezeGrantWeek ? 1 : 0)));
    lastFreezeGrantWeek = weekKey;
  }

  if (!lastStudyDate) {
    streak = Math.max(1, streak);
    lastStudyDate = todayKey;
    streakIncremented = true;
  } else {
    const gap = diffCalendarDays(lastStudyDate, todayKey);
    if (gap === 1) {
      streak += 1;
      lastStudyDate = todayKey;
      streakIncremented = true;
    } else if (gap === 2 && streakFreezes > 0) {
      // Missed exactly 1 day -> consume Streak Freeze automatically to preserve streak!
      streakFreezes -= 1;
      streak += 1;
      lastStudyDate = todayKey;
      freezeUsed = true;
      streakIncremented = true;
    } else if (gap > 1) {
      streak = 1;
      lastStudyDate = todayKey;
      streakIncremented = true;
    }
  }

  bestStreak = Math.max(bestStreak, streak);

  // Reset daily XP & quests if date rolled over
  const isNewDay = state.dailyDate !== todayKey;
  const dailyXp = isNewDay ? 0 : state.dailyXp;
  const dailyQuests = isNewDay ? createDailyQuests(todayKey) : state.dailyQuests;

  return {
    nextState: {
      ...state,
      streak,
      bestStreak,
      streakFreezes,
      lastStudyDate,
      lastFreezeGrantWeek,
      dailyDate: todayKey,
      dailyXp,
      dailyQuests,
    },
    freezeUsed,
    streakIncremented,
  };
}

export const CHIIKAWA_BADGES: BadgeDefinition[] = [
  {
    id: 'first-speak',
    title: 'Chiikawa Dạn Dĩ',
    description: 'Hoàn thành nhiệm vụ Output Nói đầu tiên',
    mascot: 'chiikawa',
    emoji: '🎙️',
    color: 'bg-[#FFE0EB] border-[#FFB8D0]',
  },
  {
    id: 'roleplay-3',
    title: 'Thổ Địa Seoul',
    description: 'Hoàn thành 3 kịch bản Roleplay đa lượt',
    mascot: 'hachiware',
    emoji: '💬',
    color: 'bg-[#DCF0FF] border-[#A8DAFF]',
  },
  {
    id: 'canvas-10',
    title: 'Thư Pháp Hangul',
    description: 'Viết tay 10 từ/câu trên Canvas thông minh',
    mascot: 'usagi',
    emoji: '✍️',
    color: 'bg-[#FFF2CC] border-[#FFE08A]',
  },
  {
    id: 'canvas-perfect',
    title: 'Nét Bút Vàng',
    description: 'Đạt từ 85 điểm trở lên khi chấm nét Hangul',
    mascot: 'chiikawa',
    emoji: '🌟',
    color: 'bg-[#FFE5D4] border-[#FFC39E]',
  },
  {
    id: 'srs-20',
    title: 'Trí Nhớ Siêu Phàm',
    description: 'Ôn tập thành công 20 thẻ từ SRS',
    mascot: 'hachiware',
    emoji: '🧠',
    color: 'bg-[#EAE2FF] border-[#CBB8FF]',
  },
  {
    id: 'streak-3',
    title: 'Ngọn Lửa Bền Bỉ',
    description: 'Giữ vững Streak học tập 3 ngày liên tiếp',
    mascot: 'usagi',
    emoji: '🔥',
    color: 'bg-[#FFE5D4] border-[#FFC39E]',
  },
  {
    id: 'streak-7',
    title: 'Chiến Binh 7 Ngày',
    description: 'Chạm mốc Streak 7 ngày không nghỉ',
    mascot: 'chiikawa',
    emoji: '🏅',
    color: 'bg-[#FFE0EB] border-[#FFB8D0]',
  },
  {
    id: 'xp-300',
    title: 'Ngôi Sao Sơ Cấp',
    description: 'Tích lũy 300 XP học tập',
    mascot: 'hachiware',
    emoji: '⭐',
    color: 'bg-[#FFF2CC] border-[#FFE08A]',
  },
  {
    id: 'book1-half',
    title: 'Chinh Phục Nửa Quyển 1',
    description: 'Hoàn thành 7 bài học trong Vitamin Korean 1',
    mascot: 'chiikawa',
    emoji: '🌸',
    color: 'bg-[#FFE0EB] border-[#FFB8D0]',
  },
  {
    id: 'book1-master',
    title: 'Tốt Nghiệp Sơ Cấp 1',
    description: 'Hoàn thành trọn bộ 15 bài Vitamin Korean 1',
    mascot: 'usagi',
    emoji: '🎓',
    color: 'bg-[#D6F5E7] border-[#A8E6CF]',
  },
  {
    id: 'topik-pass',
    title: 'Chiến Thần TOPIK I',
    description: 'Đạt ≥ 70% trong một đề thi thử TOPIK I',
    mascot: 'usagi',
    emoji: '🏆',
    color: 'bg-[#D6F5E7] border-[#A8E6CF]',
  },
  {
    id: 'book2-master',
    title: 'Đại Sứ Chiikawa Korean',
    description: 'Hoàn thành trọn bộ 30 bài Vitamin Korean 1+2',
    mascot: 'hachiware',
    emoji: '👑',
    color: 'bg-[#EAE2FF] border-[#CBB8FF]',
  },
];

export function evaluateUnlockedBadges(state: UserProgressState): string[] {
  const unlocked = new Set(state.unlockedBadges);
  const srsReviewed = Object.values(state.srsCards).filter((c) => c.reps >= 1).length;
  const maxCanvas = Math.max(0, ...Object.values(state.canvasBestScores));
  const maxTopik = Math.max(0, ...Object.values(state.topikBestScores));
  const b1Done = state.completedUnits.filter((id) => id.startsWith('1-')).length;

  if (state.spokenUnits.length >= 1) unlocked.add('first-speak');
  if (state.roleplayCompletedUnits.length >= 3) unlocked.add('roleplay-3');
  if (state.writtenWords.length >= 10) unlocked.add('canvas-10');
  if (maxCanvas >= 85) unlocked.add('canvas-perfect');
  if (srsReviewed >= 20 || state.masteredWords.length >= 20) unlocked.add('srs-20');
  if (state.bestStreak >= 3) unlocked.add('streak-3');
  if (state.bestStreak >= 7) unlocked.add('streak-7');
  if (state.xp >= 300) unlocked.add('xp-300');
  if (b1Done >= 7) unlocked.add('book1-half');
  if (b1Done >= 15) unlocked.add('book1-master');
  if (maxTopik >= 70) unlocked.add('topik-pass');
  if (state.completedUnits.length >= 30) unlocked.add('book2-master');

  return Array.from(unlocked);
}
