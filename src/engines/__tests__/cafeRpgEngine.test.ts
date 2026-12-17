import { describe, expect, it } from 'vitest';
import {
  awardBerryCoins,
  computeCafeLevel,
  computeCoinMultiplier,
  computeOwnerStats,
  purchaseShopItem,
  recordBossVictory,
  toggleEquipItem,
} from '../cafeRpgEngine';
import { CAFE_RECIPES, CAFE_SHOP_ITEMS, CAFE_TIERS, VIP_BOSSES } from '../../data/cafeCatalog';
import { createDefaultState, migrateImportedProgress } from '../../services/storage/v1Migration';
import { serializeProgressForFirestore } from '../../firebase';

describe('Seoul Cafe RPG Engine & v3 Firestore Serialization', () => {
  it('defines 5 Tiers, 20 Shop items, 12 Recipes, and 10 VIP Bosses', () => {
    expect(CAFE_TIERS.length).toBe(5);
    expect(CAFE_SHOP_ITEMS.length).toBe(20);
    expect(CAFE_RECIPES.length).toBe(12);
    expect(VIP_BOSSES.length).toBe(10);
  });

  it('scales cafe level and tier smoothly from Lv.1 to Lv.30', () => {
    expect(computeCafeLevel(0).level).toBe(1);
    expect(computeCafeLevel(0).tier.tier).toBe(1);
    expect(computeCafeLevel(600).level).toBe(6);
    expect(computeCafeLevel(600).tier.tier).toBe(2);
    expect(computeCafeLevel(4000).level).toBe(30);
    expect(computeCafeLevel(4000).tier.tier).toBe(5);
  });

  it('applies recipe bonus and x2 coin charm multiplier accurately', () => {
    const base = createDefaultState().cafeRpg;
    const now = 1_700_000_000_000;
    const mult = computeCoinMultiplier(base, now);
    expect(mult.recipeBonusPct).toBe(5); // 2% americano + 3% strawberry cake
    expect(mult.doubleActive).toBe(false);

    const boosted = { ...base, doubleCoinUntil: now + 600_000 };
    const { earned, nextRpg } = awardBerryCoins(boosted, 100, now);
    expect(earned).toBe(210); // 100 * 1.05 * 2
    expect(nextRpg.berryCoins).toBe(base.berryCoins + 210);
  });

  it('handles purchasing decor/outfit/powerup and toggling equipment', () => {
    const state = createDefaultState();
    state.cafeRpg.berryCoins = 300;

    const buyDecor = purchaseShopItem(state, 'decor-neon-sign');
    expect(buyDecor.ok).toBe(true);
    expect(buyDecor.nextState.cafeRpg.berryCoins).toBe(240);
    expect(buyDecor.nextState.cafeRpg.ownedItems).toContain('decor-neon-sign');
    expect(buyDecor.nextState.cafeRpg.equippedDecor).toContain('decor-neon-sign');

    const unequipped = toggleEquipItem(buyDecor.nextState.cafeRpg, 'decor-neon-sign');
    expect(unequipped.equippedDecor).not.toContain('decor-neon-sign');

    const buyOutfit = purchaseShopItem(buyDecor.nextState, 'outfit-chef-hat');
    expect(buyOutfit.ok).toBe(true);
    expect(buyOutfit.nextState.cafeRpg.equippedOutfit).toBe('outfit-chef-hat');

    const buyCharm = purchaseShopItem(buyOutfit.nextState, 'powerup-double-coin', 1_700_000_000_000);
    expect(buyCharm.ok).toBe(true);
    expect(buyCharm.nextState.cafeRpg.doubleCoinUntil).toBe(1_700_000_000_000 + 15 * 60 * 1000);
  });

  it('unlocks Korean recipe and awards Berry Coins on VIP Boss victory', () => {
    const base = createDefaultState().cafeRpg;
    const first = recordBossVictory(base, 'boss-1-1');
    expect(first.firstClear).toBe(true);
    expect(first.unlockedRecipeId).toBe('recipe-bungeoppang');
    expect(first.nextRpg.defeatedBosses).toContain('boss-1-1');
    expect(first.nextRpg.unlockedRecipes).toContain('recipe-bungeoppang');

    const repeat = recordBossVictory(first.nextRpg, 'boss-1-1');
    expect(repeat.firstClear).toBe(false);
    expect(repeat.unlockedRecipeId).toBeUndefined();
    expect(repeat.earnedCoins).toBeGreaterThan(0);
  });

  it('computes 4 bounded owner stats and serializes v3 Firestore document cleanly', () => {
    const migrated = migrateImportedProgress({ schemaVersion: 2, xp: 250, masteredWords: ['1-2-1-v0'] });
    const stats = computeOwnerStats(migrated);
    expect(stats.speaking).toBeGreaterThanOrEqual(5);
    expect(stats.vocab).toBeLessThanOrEqual(100);

    const payload = serializeProgressForFirestore(migrated, 'user-uid-123');
    expect(Object.keys(payload.cafeRpg).length).toBe(11);
    expect(payload.cafeRpg.companion).toBe('chiikawa');
    expect(payload.masteredGrammar).toEqual([]);
  });
});
