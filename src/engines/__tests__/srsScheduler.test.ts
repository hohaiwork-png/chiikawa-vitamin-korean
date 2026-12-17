import { describe, expect, it } from 'vitest';
import {
  evaluateUnlockedBadges,
  recordStudyActivity,
  scheduleSrsCard,
} from '../srsScheduler';
import { createDefaultState } from '../../services/storage/v1Migration';

describe('srsScheduler & Streak Engine', () => {
  it('progresses intervals correctly for Again, Hard, Good, and Easy ratings', () => {
    const now = Date.UTC(2026, 11, 17, 10, 0, 0);
    const c1 = scheduleSrsCard(undefined, '1-2-1-v0', 3, now); // Good -> 1 day
    expect(c1.intervalDays).toBe(1);
    expect(c1.reps).toBe(1);

    const c2 = scheduleSrsCard(c1, '1-2-1-v0', 3, now); // Good -> 4 days
    expect(c2.intervalDays).toBe(4);
    expect(c2.reps).toBe(2);

    const c3 = scheduleSrsCard(c2, '1-2-1-v0', 4, now); // Easy -> boosted interval
    expect(c3.intervalDays).toBeGreaterThan(c2.intervalDays);

    const reset = scheduleSrsCard(c3, '1-2-1-v0', 1, now); // Again -> reset reps, increment lapses
    expect(reset.reps).toBe(0);
    expect(reset.lapses).toBe(1);
    expect(reset.intervalDays).toBe(0);
  });

  it('tracks real calendar streaks and automatically uses Streak Freeze for 1 missed day', () => {
    const day1 = new Date(2026, 11, 10, 12, 0, 0);
    const day2 = new Date(2026, 11, 11, 12, 0, 0);
    const day4 = new Date(2026, 11, 13, 12, 0, 0); // missed day3 (gap = 2)
    const day8 = new Date(2026, 11, 17, 12, 0, 0); // missed > 1 day

    let s = createDefaultState(day1);
    s = recordStudyActivity(s, day1).nextState;
    expect(s.streak).toBe(1);

    const r2 = recordStudyActivity(s, day2);
    expect(r2.nextState.streak).toBe(2);
    expect(r2.freezeUsed).toBe(false);

    const r4 = recordStudyActivity(r2.nextState, day4);
    expect(r4.freezeUsed).toBe(true);
    expect(r4.nextState.streak).toBe(3);
    expect(r4.nextState.streakFreezes).toBe(0);

    const r8 = recordStudyActivity(r4.nextState, day8);
    expect(r8.nextState.streak).toBe(1);
    expect(r8.nextState.bestStreak).toBe(3);
  });

  it('unlocks Chiikawa badges when milestones are reached', () => {
    const s = createDefaultState();
    s.spokenUnits = ['1-2-1'];
    s.roleplayCompletedUnits = ['1-2-1', '1-2-2', '1-2-3'];
    s.xp = 350;
    s.canvasBestScores = { '1-2-1-v0': 92 };
    const badges = evaluateUnlockedBadges(s);
    expect(badges).toContain('first-speak');
    expect(badges).toContain('roleplay-3');
    expect(badges).toContain('xp-300');
    expect(badges).toContain('canvas-perfect');
  });
});
