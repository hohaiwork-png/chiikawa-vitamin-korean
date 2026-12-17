import type { CafeRpgState, MascotId, UserProgressState } from '../../types/curriculum';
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

export function createDefaultCafeRpgState(): CafeRpgState {
  return {
    companion: 'chiikawa',
    berryCoins: 50,
    totalCoinsEarned: 50,
    ownedItems: [],
    equippedDecor: [],
    equippedOutfit: '',
    unlockedRecipes: ['recipe-americano', 'recipe-strawberry-cake'],
    defeatedBosses: [],
    powerUps: {
      hint5050: 1,
      heartPotion: 1,
    },
    doubleCoinUntil: 0,
    minigameBestScores: {},
  };
}

function normalizeCafeRpg(raw: unknown): CafeRpgState {
  const base = createDefaultCafeRpgState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const strArr = (val: unknown, max: number): string[] =>
    Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string').slice(0, max) : [];
  const companion: MascotId =
    obj.companion === 'hachiware' || obj.companion === 'usagi' || obj.companion === 'chiikawa'
      ? obj.companion
      : base.companion;
  const berryCoins =
    typeof obj.berryCoins === 'number' && Number.isFinite(obj.berryCoins)
      ? Math.max(0, Math.min(10000000, Math.round(obj.berryCoins)))
      : base.berryCoins;
  const totalCoinsEarned =
    typeof obj.totalCoinsEarned === 'number' && Number.isFinite(obj.totalCoinsEarned)
      ? Math.max(berryCoins, Math.min(10000000, Math.round(obj.totalCoinsEarned)))
      : Math.max(base.totalCoinsEarned, berryCoins);
  const rawPower =
    obj.powerUps && typeof obj.powerUps === 'object'
      ? (obj.powerUps as Record<string, unknown>)
      : {};
  const clampPower = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v)
      ? Math.max(0, Math.min(99, Math.round(v)))
      : fallback;
  const rawScores =
    obj.minigameBestScores && typeof obj.minigameBestScores === 'object'
      ? (obj.minigameBestScores as Record<string, unknown>)
      : {};
  const minigameBestScores: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawScores).slice(0, 20)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      minigameBestScores[k] = Math.round(v);
    }
  }
  const unlockedRecipes = strArr(obj.unlockedRecipes, 24);
  for (const starter of base.unlockedRecipes) {
    if (!unlockedRecipes.includes(starter)) unlockedRecipes.unshift(starter);
  }
  return {
    companion,
    berryCoins,
    totalCoinsEarned,
    ownedItems: strArr(obj.ownedItems, 40),
    equippedDecor: strArr(obj.equippedDecor, 16),
    equippedOutfit: typeof obj.equippedOutfit === 'string' ? obj.equippedOutfit.slice(0, 40) : '',
    unlockedRecipes: unlockedRecipes.slice(0, 24),
    defeatedBosses: strArr(obj.defeatedBosses, 20),
    powerUps: {
      hint5050: clampPower(rawPower.hint5050, base.powerUps.hint5050),
      heartPotion: clampPower(rawPower.heartPotion, base.powerUps.heartPotion),
    },
    doubleCoinUntil:
      typeof obj.doubleCoinUntil === 'number' && Number.isFinite(obj.doubleCoinUntil)
        ? Math.max(0, Math.floor(obj.doubleCoinUntil))
        : 0,
    minigameBestScores,
  };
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
    masteredGrammar: [],
    writtenWords: [],
    canvasBestScores: {},
    srsCards: {},
    mistakeBank: [],
    unlockedBadges: [],
    topikBestScores: {},
    cafeRpg: createDefaultCafeRpgState(),
    updatedAt: now.getTime(),
  };
}

/**
 * Safely migrates either a v1 (`chii_vk_output_v3`) JSON backup or a partial v2/v3 JSON object
 * into a fully valid `UserProgressState` without losing any XP, completed units, spoken units,
 * mastered vocabulary, written words, grammar mastery, or Seoul Cafe RPG progress.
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
    masteredGrammar: strArr(obj.masteredGrammar).slice(0, 150),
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
    cafeRpg: normalizeCafeRpg(obj.cafeRpg),
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : now.getTime(),
  };

  merged.unlockedBadges = evaluateUnlockedBadges(merged);
  return merged;
}
