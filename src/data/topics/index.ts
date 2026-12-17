import type {
  GrammarComparisonPair,
  GrammarDrillItem,
  SupplementalGrammarPoint,
  TopicPack,
  VocabEntry,
} from '../../types/curriculum';
import { BOOK1_TOPIC_PACKS } from './topicsBook1';
import { BOOK2_TOPIC_PACKS } from './topicsBook2';
import { GRAMMAR_COMPARISONS } from './grammarComparisons';
import { GRAMMAR_DRILLS } from './grammarDrills';

export { BOOK1_TOPIC_PACKS, BOOK2_TOPIC_PACKS, GRAMMAR_COMPARISONS, GRAMMAR_DRILLS };

export const TOPIC_PACKS: TopicPack[] = [...BOOK1_TOPIC_PACKS, ...BOOK2_TOPIC_PACKS];

export function getTopicPack(topicId: string): TopicPack | undefined {
  return TOPIC_PACKS.find((t) => t.id === topicId);
}

export function getTopicsForUnit(unitId: string): TopicPack[] {
  return TOPIC_PACKS.filter((t) => t.linkedUnitIds.includes(unitId));
}

export function getComparisonsForTopic(topicId: string): GrammarComparisonPair[] {
  return GRAMMAR_COMPARISONS.filter((c) => c.topicIds.includes(topicId));
}

export function getDrillsForTopic(topicId: string): GrammarDrillItem[] {
  return GRAMMAR_DRILLS.filter((d) => d.topicId === topicId);
}

export function getAllSupplementalGrammar(): SupplementalGrammarPoint[] {
  return TOPIC_PACKS.flatMap((t) => t.grammar);
}

let cachedTopicVocab: VocabEntry[] | null = null;

export function getAllTopicVocab(): VocabEntry[] {
  if (cachedTopicVocab) return cachedTopicVocab;
  const entries: VocabEntry[] = [];
  for (const topic of TOPIC_PACKS) {
    const primaryUnit = topic.linkedUnitIds[0] || (topic.book === 1 ? '1-2-1' : '2-1-1');
    for (const item of topic.vocab) {
      entries.push({
        id: item.id,
        ko: item.ko,
        pron: '',
        vi: item.vi,
        cat: item.pos,
        unitId: primaryUnit,
        unitCode: `${topic.emoji} ${topic.viTitle}`,
        book: topic.book,
        topicId: topic.id,
        topicTitle: topic.viTitle,
        pos: item.pos,
        source: item.source,
        hanjaVi: item.hanjaVi,
        collocation: item.collocation,
        example: item.example,
        synonym: item.synonym,
        antonym: item.antonym,
      });
    }
  }
  cachedTopicVocab = entries;
  return entries;
}
