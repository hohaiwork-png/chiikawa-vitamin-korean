import type { Chapter, Unit, VocabEntry } from '../types/curriculum';
import { CHAPTERS } from './chapters';
import { BOOK1_UNITS } from './book1';
import { BOOK2_UNITS } from './book2';
import {
  TOPIC_PACKS,
  GRAMMAR_COMPARISONS,
  GRAMMAR_DRILLS,
  getTopicPack,
  getTopicsForUnit,
  getComparisonsForTopic,
  getDrillsForTopic,
  getAllSupplementalGrammar,
  getAllTopicVocab,
} from './topics';

export {
  CHAPTERS,
  BOOK1_UNITS,
  BOOK2_UNITS,
  TOPIC_PACKS,
  GRAMMAR_COMPARISONS,
  GRAMMAR_DRILLS,
  getTopicPack,
  getTopicsForUnit,
  getComparisonsForTopic,
  getDrillsForTopic,
  getAllSupplementalGrammar,
  getAllTopicVocab,
};

export const UNITS: Unit[] = [...BOOK1_UNITS, ...BOOK2_UNITS];

export function getUnit(id: string): Unit {
  return UNITS.find((u) => u.id === id) || UNITS[3] || UNITS[0];
}

export function getChapter(id: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

let cachedVocab: VocabEntry[] | null = null;
let cachedCombinedVocab: VocabEntry[] | null = null;

export function getAllVocab(): VocabEntry[] {
  if (cachedVocab) return cachedVocab;
  const list: VocabEntry[] = [];
  for (const unit of UNITS) {
    unit.vocab.forEach((v, idx) => {
      list.push({
        ...v,
        id: `${unit.id}-v${idx}`,
        unitId: unit.id,
        unitCode: `Q${unit.book} • ${unit.code}`,
        book: unit.book,
        source: 'Vitamin Korean',
      });
    });
  }
  cachedVocab = list;
  return list;
}

export function getAllCombinedVocab(): VocabEntry[] {
  if (cachedCombinedVocab) return cachedCombinedVocab;
  cachedCombinedVocab = [...getAllVocab(), ...getAllTopicVocab()];
  return cachedCombinedVocab;
}

export function getNextRecommendedUnit(completedUnits: string[], activeBook: 1 | 2): Unit {
  const bookUnits = UNITS.filter((u) => u.book === activeBook);
  if (activeBook === 1) {
    // Default recommended start for learners who already recognize Hangul is Chapter 2 (1-2-1),
    // falling back to Chapter 1 if all later units are completed.
    const fromCh2 = bookUnits.filter((u) => !u.id.startsWith('1-1-'));
    const nextMain = fromCh2.find((u) => !completedUnits.includes(u.id));
    if (nextMain) return nextMain;
  }
  return bookUnits.find((u) => !completedUnits.includes(u.id)) || bookUnits[0] || UNITS[0];
}
