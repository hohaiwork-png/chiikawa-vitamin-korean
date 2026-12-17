import type { CafeRpgState, UserProgressState } from '../types/curriculum';
import {
  CAFE_RECIPES,
  CAFE_SHOP_ITEMS,
  CAFE_TIERS,
  VIP_BOSSES,
  type CafeTier,
} from '../data/cafeCatalog';

export interface OwnerStats {
  speaking: number; // 0-100
  writing: number;  // 0-100
  vocab: number;    // 0-100
  grammar: number;  // 0-100
}

export interface CafeLevelInfo {
  level: number;
  tier: CafeTier;
  xpInLevel: number;
  xpForNextLevel: number;
  progressPct: number;
}

const XP_PER_LEVEL = 120;
const MAX_LEVEL = 30;

export function computeCafeLevel(totalXp: number): CafeLevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp || 0));
  const rawLevel = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const level = Math.min(MAX_LEVEL, rawLevel);
  const xpInLevel = level >= MAX_LEVEL ? XP_PER_LEVEL : safeXp % XP_PER_LEVEL;
  const progressPct = level >= MAX_LEVEL ? 100 : Math.min(100, Math.round((xpInLevel / XP_PER_LEVEL) * 100));
  const tier =
    CAFE_TIERS.find((t) => level >= t.minLevel && level <= t.maxLevel) ||
    CAFE_TIERS[CAFE_TIERS.length - 1];
  return {
    level,
    tier,
    xpInLevel,
    xpForNextLevel: XP_PER_LEVEL,
    progressPct,
  };
}

export function computeOwnerStats(progress: UserProgressState): OwnerStats {
  const speakingRaw =
    (progress.spokenUnits.length * 2.2) + (progress.roleplayCompletedUnits.length * 2.5);
  const writingRaw =
    (progress.writtenWords.length * 1.4) + (Object.keys(progress.canvasBestScores || {}).length * 1.0);
  const vocabRaw = (progress.masteredWords.length / 3.5);
  const grammarRaw =
    (progress.completedUnits.length * 2.0) +
    ((progress.masteredGrammar?.length || 0) * 1.5) +
    ((progress.cafeRpg?.defeatedBosses?.length || 0) * 4);

  const clamp = (n: number) => Math.max(5, Math.min(100, Math.round(n)));
  return {
    speaking: clamp(speakingRaw),
    writing: clamp(writingRaw),
    vocab: clamp(vocabRaw),
    grammar: clamp(grammarRaw),
  };
}

export function computeRecipeBonusPct(unlockedRecipes: string[]): number {
  let total = 0;
  for (const id of unlockedRecipes || []) {
    const r = CAFE_RECIPES.find((rec) => rec.id === id);
    if (r) total += r.bonusPct;
  }
  return Math.min(60, total);
}

export function computeCoinMultiplier(rpg: CafeRpgState, nowMs = Date.now()): {
  multiplier: number;
  recipeBonusPct: number;
  doubleActive: boolean;
  doubleMinutesLeft: number;
} {
  const recipeBonusPct = computeRecipeBonusPct(rpg.unlockedRecipes);
  const doubleActive = (rpg.doubleCoinUntil || 0) > nowMs;
  const doubleMinutesLeft = doubleActive
    ? Math.max(1, Math.ceil((rpg.doubleCoinUntil - nowMs) / 60000))
    : 0;
  const baseMult = 1 + recipeBonusPct / 100;
  const multiplier = doubleActive ? baseMult * 2 : baseMult;
  return {
    multiplier,
    recipeBonusPct,
    doubleActive,
    doubleMinutesLeft,
  };
}

export function awardBerryCoins(
  rpg: CafeRpgState,
  baseAmount: number,
  nowMs = Date.now(),
): { nextRpg: CafeRpgState; earned: number } {
  if (baseAmount <= 0) return { nextRpg: rpg, earned: 0 };
  const { multiplier } = computeCoinMultiplier(rpg, nowMs);
  const earned = Math.max(1, Math.round(baseAmount * multiplier));
  return {
    earned,
    nextRpg: {
      ...rpg,
      berryCoins: Math.min(10000000, rpg.berryCoins + earned),
      totalCoinsEarned: Math.min(10000000, rpg.totalCoinsEarned + earned),
    },
  };
}

export function purchaseShopItem(
  state: UserProgressState,
  itemId: string,
  nowMs = Date.now(),
): { ok: boolean; reason?: string; nextState: UserProgressState } {
  const item = CAFE_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, reason: 'Không tìm thấy vật phẩm.', nextState: state };

  const rpg = state.cafeRpg;
  if (rpg.berryCoins < item.price) {
    return {
      ok: false,
      reason: `Cần thêm ${item.price - rpg.berryCoins} 🍓 Xu Dâu để mua món này.`,
      nextState: state,
    };
  }

  if (item.category === 'decor' || item.category === 'outfit') {
    if (rpg.ownedItems.includes(item.id)) {
      return { ok: false, reason: 'Bạn đã sở hữu món này rồi!', nextState: state };
    }
    const nextOwned = [...rpg.ownedItems, item.id].slice(0, 40);
    const nextEquippedDecor =
      item.category === 'decor' && !rpg.equippedDecor.includes(item.id)
        ? [...rpg.equippedDecor, item.id].slice(0, 16)
        : rpg.equippedDecor;
    const nextEquippedOutfit =
      item.category === 'outfit' ? item.id : rpg.equippedOutfit;

    return {
      ok: true,
      nextState: {
        ...state,
        cafeRpg: {
          ...rpg,
          berryCoins: rpg.berryCoins - item.price,
          ownedItems: nextOwned,
          equippedDecor: nextEquippedDecor,
          equippedOutfit: nextEquippedOutfit,
        },
        updatedAt: nowMs,
      },
    };
  }

  // Consumable power-ups
  if (item.id === 'powerup-heart') {
    return {
      ok: true,
      nextState: {
        ...state,
        hearts: 5,
        cafeRpg: {
          ...rpg,
          berryCoins: rpg.berryCoins - item.price,
          powerUps: {
            ...rpg.powerUps,
            heartPotion: Math.min(99, rpg.powerUps.heartPotion + 1),
          },
        },
        updatedAt: nowMs,
      },
    };
  }

  if (item.id === 'powerup-hint5050') {
    return {
      ok: true,
      nextState: {
        ...state,
        cafeRpg: {
          ...rpg,
          berryCoins: rpg.berryCoins - item.price,
          powerUps: {
            ...rpg.powerUps,
            hint5050: Math.min(99, rpg.powerUps.hint5050 + 1),
          },
        },
        updatedAt: nowMs,
      },
    };
  }

  if (item.id === 'powerup-double-coin') {
    const startFrom = Math.max(nowMs, rpg.doubleCoinUntil || 0);
    return {
      ok: true,
      nextState: {
        ...state,
        cafeRpg: {
          ...rpg,
          berryCoins: rpg.berryCoins - item.price,
          doubleCoinUntil: startFrom + 15 * 60 * 1000,
        },
        updatedAt: nowMs,
      },
    };
  }

  if (item.id === 'powerup-streak-freeze') {
    if (state.streakFreezes >= 2) {
      return { ok: false, reason: 'Bạn đã đạt tối đa 2 Khiên bảo vệ Streak!', nextState: state };
    }
    return {
      ok: true,
      nextState: {
        ...state,
        streakFreezes: Math.min(2, state.streakFreezes + 1),
        cafeRpg: {
          ...rpg,
          berryCoins: rpg.berryCoins - item.price,
        },
        updatedAt: nowMs,
      },
    };
  }

  return { ok: false, reason: 'Vật phẩm chưa hỗ trợ.', nextState: state };
}

export function toggleEquipItem(rpg: CafeRpgState, itemId: string): CafeRpgState {
  if (!rpg.ownedItems.includes(itemId)) return rpg;
  const item = CAFE_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return rpg;

  if (item.category === 'outfit') {
    return {
      ...rpg,
      equippedOutfit: rpg.equippedOutfit === itemId ? '' : itemId,
    };
  }

  if (item.category === 'decor') {
    const exists = rpg.equippedDecor.includes(itemId);
    return {
      ...rpg,
      equippedDecor: exists
        ? rpg.equippedDecor.filter((id) => id !== itemId)
        : [...rpg.equippedDecor, itemId].slice(0, 16),
    };
  }

  return rpg;
}

export function recordBossVictory(
  rpg: CafeRpgState,
  bossId: string,
  nowMs = Date.now(),
): { nextRpg: CafeRpgState; earnedCoins: number; unlockedRecipeId?: string; firstClear: boolean } {
  const boss = VIP_BOSSES.find((b) => b.id === bossId);
  if (!boss) return { nextRpg: rpg, earnedCoins: 0, firstClear: false };

  const firstClear = !rpg.defeatedBosses.includes(bossId);
  const baseCoins = firstClear ? boss.rewardCoins : Math.round(boss.rewardCoins * 0.45);
  const { nextRpg: withCoins, earned } = awardBerryCoins(rpg, baseCoins, nowMs);

  const defeatedBosses = firstClear
    ? [...withCoins.defeatedBosses, bossId].slice(0, 20)
    : withCoins.defeatedBosses;

  const unlockedRecipeId =
    boss.unlockRecipeId && !withCoins.unlockedRecipes.includes(boss.unlockRecipeId)
      ? boss.unlockRecipeId
      : undefined;

  const unlockedRecipes = unlockedRecipeId
    ? [...withCoins.unlockedRecipes, unlockedRecipeId].slice(0, 24)
    : withCoins.unlockedRecipes;

  return {
    earnedCoins: earned,
    unlockedRecipeId,
    firstClear,
    nextRpg: {
      ...withCoins,
      defeatedBosses,
      unlockedRecipes,
    },
  };
}
