import { describe, expect, it } from 'vitest';
import { migrateImportedProgress } from '../../services/storage/v1Migration';

describe('v1Migration (chii_vk_output_v3 -> v2)', () => {
  it('migrates v1 progress JSON without losing XP, units, spoken, written, or mastered words', () => {
    const v1Sample = {
      activeView: 'roadmap',
      activeBook: 2,
      activeUnitId: '2-1-1',
      ttsRate: 0.72,
      soundOn: true,
      hearts: 4,
      streak: 5,
      xp: 420,
      dailyXp: 35,
      dailyGoal: 50,
      completedUnits: ['1-2-1', '1-2-2'],
      spokenUnits: ['1-2-1'],
      masteredWords: ['1-2-1-v0', '1-2-1-v1'],
      writtenWords: ['1-2-1-sent'],
    };

    const migrated = migrateImportedProgress(v1Sample);
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.activeBook).toBe(2);
    expect(migrated.xp).toBe(420);
    expect(migrated.streak).toBe(5);
    expect(migrated.completedUnits).toEqual(['1-2-1', '1-2-2']);
    expect(migrated.spokenUnits).toEqual(['1-2-1']);
    expect(migrated.writtenWords).toEqual(['1-2-1-sent']);
    expect(migrated.masteredWords).toEqual(['1-2-1-v0', '1-2-1-v1']);
    // Mastered v1 words should automatically be seeded into SRS cards
    expect(migrated.srsCards['1-2-1-v0']).toBeDefined();
    expect(migrated.srsCards['1-2-1-v0'].reps).toBeGreaterThanOrEqual(1);
    expect(migrated.unlockedBadges).toContain('first-speak');
    expect(migrated.unlockedBadges).toContain('xp-300');
  });
});
