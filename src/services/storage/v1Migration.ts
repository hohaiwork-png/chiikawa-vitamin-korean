import type { UserProgressState } from '../../types/curriculum';
import {
  createDailyQuests,
  evaluateUnlockedBadges,
  getIsoWeekKey,
  getLocalDateKey,
  scheduleSrsCard,
} from '../../engines/srsScheduler';

export const V1_STORAGE_KEY = 'chii_vk_output_v3';
export const V2_STORAGE_KEY = 'chii_vk_v2_state';

function generateProfileId(): string {
  return `chii-${Math.random().toString(36).slice(2, 10)}`;
}

export function createDefaultState(now = new Date()): UserProgressState {
  const todayKey = getLocalDateKey(now);
  const weekKey = getIsoWeekKey(now);
  return {
    schemaVersion: 2,
    profileId: generateProfileId(),
    displayName: 'Bạn học Chiikawa',
    activeView: 'roadmap',
    activeBook: 1,
    activeUnitId: '1-2-1',
    lessonTab: 'output',
    ttsRate: 1.0,
    soundOn: true,
    hearts: 5,
    streak: 1,
    bestStreak: 1,
    streakFreezes: 1,
    lastStudyDate: null,
    lastFreezeGrantWeek: weekKey,
    xp: 0,
    dailyXp: 0,
    dailyGoal: 50,
    dailyDate: todayKey,
    dailyQuests: createDailyQuests(todayKey),
    completedUnits: [],
    spokenUnits: [],
    roleplayCompletedUnits: [],
    masteredWords: [],
    writtenWords: [],
    canvasBestScores: {},
    srsCards: {},
    mistakeBank: [],
    unlockedBadges: [],
    topikBestScores: {},
    updatedAt: now.getTime(),
  };
}

/**
 * Safely migrates either a v1 (`chii_vk_output_v3`) JSON backup or a partial v2 JSON object
 * into a fully valid v2 `UserProgressState` without losing any XP, completed units, spoken units,
 * mastered vocabulary, or written words.
 */
export function migrateImportedProgress(raw: unknown, now = new Date()): UserProgressState {
  const base = createDefaultState(now);
  if (!raw || typeof raw !== 'object') return base;

  const obj = raw as Record<string, unknown>;
  const isV2 = obj.schemaVersion === 2;

  const strArr = (val: unknown): string[] =>
    Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string') : [];

  const masteredWords = strArr(obj.masteredWords);
  const srsCards =
    isV2 && obj.srsCards && typeof obj.srsCards === 'object'
      ? { ...(obj.srsCards as UserProgressState['srsCards']) }
      : {};

  // Seed SRS intervals for v1 masteredWords so learners don't have to re-learn words they already know
  for (const wordId of masteredWords) {
    if (!srsCards[wordId]) {
      srsCards[wordId] = scheduleSrsCard(undefined, wordId, 4, now.getTime());
    }
  }

  const streak = typeof obj.streak === 'number' && obj.streak >= 1 ? obj.streak : base.streak;
  const bestStreak =
    typeof obj.bestStreak === 'number' ? Math.max(obj.bestStreak, streak) : streak;

  const merged: UserProgressState = {
    ...base,
    profileId: typeof obj.profileId === 'string' && obj.profileId ? obj.profileId : base.profileId,
    displayName:
      typeof obj.displayName === 'string' && obj.displayName ? obj.displayName : base.displayName,
    activeBook: obj.activeBook === 2 ? 2 : 1,
    activeUnitId:
      typeof obj.activeUnitId === 'string' && obj.activeUnitId ? obj.activeUnitId : base.activeUnitId,
    ttsRate: typeof obj.ttsRate === 'number' ? obj.ttsRate : 1.0,
    soundOn: typeof obj.soundOn === 'boolean' ? obj.soundOn : true,
    hearts: typeof obj.hearts === 'number' ? Math.max(0, Math.min(5, obj.hearts)) : 5,
    streak,
    bestStreak,
    streakFreezes:
      typeof obj.streakFreezes === 'number' ? Math.max(0, Math.min(2, obj.streakFreezes)) : 1,
    lastStudyDate: typeof obj.lastStudyDate === 'string' ? obj.lastStudyDate : base.lastStudyDate,
    lastFreezeGrantWeek:
      typeof obj.lastFreezeGrantWeek === 'string'
        ? obj.lastFreezeGrantWeek
        : base.lastFreezeGrantWeek,
    xp: typeof obj.xp === 'number' ? Math.max(0, obj.xp) : 0,
    dailyXp: typeof obj.dailyXp === 'number' ? Math.max(0, obj.dailyXp) : 0,
    dailyGoal: typeof obj.dailyGoal === 'number' ? Math.max(20, obj.dailyGoal) : 50,
    dailyDate:
      typeof obj.dailyDate === 'string' && obj.dailyDate === base.dailyDate
        ? obj.dailyDate
        : base.dailyDate,
    dailyQuests:
      typeof obj.dailyDate === 'string' &&
      obj.dailyDate === base.dailyDate &&
      Array.isArray(obj.dailyQuests) &&
      obj.dailyQuests.length > 0
        ? (obj.dailyQuests as UserProgressState['dailyQuests'])
        : base.dailyQuests,
    completedUnits: strArr(obj.completedUnits),
    spokenUnits: strArr(obj.spokenUnits),
    roleplayCompletedUnits: strArr(obj.roleplayCompletedUnits),
    masteredWords,
    writtenWords: strArr(obj.writtenWords),
    canvasBestScores:
      obj.canvasBestScores && typeof obj.canvasBestScores === 'object'
        ? (obj.canvasBestScores as Record<string, number>)
        : {},
    srsCards,
    mistakeBank: Array.isArray(obj.mistakeBank)
      ? (obj.mistakeBank as UserProgressState['mistakeBank'])
      : [],
    unlockedBadges: strArr(obj.unlockedBadges),
    topikBestScores:
      obj.topikBestScores && typeof obj.topikBestScores === 'object'
        ? (obj.topikBestScores as Record<string, number>)
        : {},
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : now.getTime(),
  };

  merged.unlockedBadges = evaluateUnlockedBadges(merged);
  return merged;
}
