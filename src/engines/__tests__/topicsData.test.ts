import { describe, expect, it } from 'vitest';
import {
  GRAMMAR_COMPARISONS,
  GRAMMAR_DRILLS,
  TOPIC_PACKS,
  UNITS,
  getAllCombinedVocab,
  getAllSupplementalGrammar,
  getAllTopicVocab,
  getAllVocab,
  getTopicsForUnit,
} from '../../data/curriculum';

describe('v3.0 Multi-Source Topic Packs & Grammar Data', () => {
  it('provides 15 Topic Packs covering Book 1 (7) and Book 2 (8)', () => {
    expect(TOPIC_PACKS.length).toBe(15);
    expect(TOPIC_PACKS.filter((t) => t.book === 1).length).toBe(7);
    expect(TOPIC_PACKS.filter((t) => t.book === 2).length).toBe(8);
  });

  it('contains > 500 rich topic vocabulary items with unique IDs and full metadata', () => {
    const topicVocab = getAllTopicVocab();
    expect(topicVocab.length).toBeGreaterThanOrEqual(500);
    const ids = new Set(topicVocab.map((v) => v.id));
    expect(ids.size).toBe(topicVocab.length);

    for (const item of topicVocab) {
      expect(item.ko.trim().length).toBeGreaterThan(0);
      expect(item.vi.trim().length).toBeGreaterThan(0);
      expect(item.collocation?.trim().length).toBeGreaterThan(0);
      expect(item.example?.ko.trim().length).toBeGreaterThan(0);
      expect(item.example?.vi.trim().length).toBeGreaterThan(0);
    }

    const withHanja = topicVocab.filter((v) => Boolean(v.hanjaVi));
    expect(withHanja.length).toBeGreaterThanOrEqual(200);
  });

  it('combines core and topic vocab into >= 680 unique entries', () => {
    const combined = getAllCombinedVocab();
    expect(combined.length).toBe(getAllVocab().length + getAllTopicVocab().length);
    expect(combined.length).toBeGreaterThanOrEqual(680);
    const ids = new Set(combined.map((v) => v.id));
    expect(ids.size).toBe(combined.length);
  });

  it('links every single unit in Vitamin Korean 1+2 to at least one Topic Pack', () => {
    for (const unit of UNITS) {
      const linked = getTopicsForUnit(unit.id);
      expect(linked.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('provides >= 30 supplemental grammar points, 15 comparisons, and 60 valid drills', () => {
    const supp = getAllSupplementalGrammar();
    expect(supp.length).toBeGreaterThanOrEqual(30);
    expect(GRAMMAR_COMPARISONS.length).toBe(15);
    expect(GRAMMAR_DRILLS.length).toBe(60);

    for (const drill of GRAMMAR_DRILLS) {
      expect(drill.options.length).toBe(4);
      expect(drill.ans).toBeGreaterThanOrEqual(0);
      expect(drill.ans).toBeLessThan(drill.options.length);
      expect(drill.explanation.trim().length).toBeGreaterThan(0);
    }
  });
});
