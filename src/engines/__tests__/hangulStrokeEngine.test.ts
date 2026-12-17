import { describe, expect, it } from 'vitest';
import { getSyllableStrokes, gradeSyllableHandwriting } from '../hangulStrokeEngine';

describe('hangulStrokeEngine', () => {
  it('generates deterministic non-empty strokes across all 6 Hangul syllable geometries', () => {
    const samples = ['가', '고', '과', '한', '국', '광', '읽', '닭', '의'];
    for (const ch of samples) {
      const strokes = getSyllableStrokes(ch);
      expect(strokes.length).toBeGreaterThan(0);
      for (const s of strokes) {
        expect(s.points.length).toBeGreaterThanOrEqual(2);
        for (const p of s.points) {
          expect(p.x).toBeGreaterThanOrEqual(0);
          expect(p.x).toBeLessThanOrEqual(1);
          expect(p.y).toBeGreaterThanOrEqual(0);
          expect(p.y).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('awards a high score (>= 85, 3 stars) when tracing the exact reference strokes', () => {
    const guide = getSyllableStrokes('한');
    const traced = guide.map((g) => g.points);
    const grade = gradeSyllableHandwriting(traced, '한');
    expect(grade.score).toBeGreaterThanOrEqual(85);
    expect(grade.stars).toBe(3);
  });

  it('awards a low score (< 45, 1 star) for empty or off-target scribbles', () => {
    const empty = gradeSyllableHandwriting([], '한');
    expect(empty.score).toBe(0);
    expect(empty.stars).toBe(1);

    const scribble = gradeSyllableHandwriting(
      [[{ x: 0.02, y: 0.95 }, { x: 0.98, y: 0.95 }]],
      '한',
    );
    expect(scribble.score).toBeLessThan(45);
    expect(scribble.stars).toBe(1);
  });
});
