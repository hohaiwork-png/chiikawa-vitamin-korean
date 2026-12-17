import { describe, expect, it } from 'vitest';
import { analyzeKoreanPron } from '../pronunciationEngine';
import { getAllVocab } from '../../data/curriculum';

describe('pronunciationEngine (표준 발음법 v2)', () => {
  it('handles liaison (연음법칙) and ㅇ exception', () => {
    expect(analyzeKoreanPron('한국어').pron).toBe('[한구거]');
    expect(analyzeKoreanPron('먹어요').pron).toBe('[머거요]');
    expect(analyzeKoreanPron('월요일').pron).toBe('[워료일]');
    expect(analyzeKoreanPron('생일').pron).toBe('[생일]');
    expect(analyzeKoreanPron('생일').changed).toBe(false);
  });

  it('handles nasalization (비음화) including ㄱ/ㅂ+ㄹ', () => {
    expect(analyzeKoreanPron('감사합니다').pron).toBe('[감사함니다]');
    expect(analyzeKoreanPron('입니다').pron).toBe('[임니다]');
    expect(analyzeKoreanPron('학년').pron).toBe('[항년]');
    expect(analyzeKoreanPron('국립').pron).toBe('[궁닙]');
  });

  it('handles tensification (경음화) including -(으)ㄹ phrases', () => {
    expect(analyzeKoreanPron('학교').pron).toBe('[학꾜]');
    expect(analyzeKoreanPron('식당').pron).toBe('[식땅]');
    expect(analyzeKoreanPron('할 수 있어요').pron).toBe('[할 쑤 이써요]');
    expect(analyzeKoreanPron('할 거예요').pron).toBe('[할 꺼예요]');
  });

  it('handles aspiration (거센소리되기) and ㅎ deletion (ㅎ 탈락)', () => {
    expect(analyzeKoreanPron('좋아요').pron).toBe('[조아요]');
    expect(analyzeKoreanPron('좋겠어요').pron).toBe('[조케써요]');
    expect(analyzeKoreanPron('축하해요').pron).toBe('[추카해요]');
  });

  it('handles palatalization (구개음화) and liquidization (유음화)', () => {
    expect(analyzeKoreanPron('같이').pron).toBe('[가치]');
    expect(analyzeKoreanPron('설날').pron).toBe('[설랄]');
    expect(analyzeKoreanPron('연락').pron).toBe('[열락]');
  });

  it('handles syllable-final neutralization and double-patchim exceptions', () => {
    expect(analyzeKoreanPron('옷').pron).toBe('[옫]');
    expect(analyzeKoreanPron('꽃').pron).toBe('[꼳]');
    expect(analyzeKoreanPron('부엌').pron).toBe('[부억]');
    expect(analyzeKoreanPron('읽다').pron).toBe('[익따]');
    expect(analyzeKoreanPron('읽고').pron).toBe('[일꼬]');
    expect(analyzeKoreanPron('읽어요').pron).toBe('[일거요]');
    expect(analyzeKoreanPron('밟다').pron).toBe('[밥따]');
  });

  it('handles ㄴ-insertion compounds and ㅢ rules', () => {
    expect(analyzeKoreanPron('서울역').pron).toBe('[서울력]');
    expect(analyzeKoreanPron('한국 요리').pron).toBe('[한궁 뇨리]');
    expect(analyzeKoreanPron('색연필').pron).toBe('[생년필]');
    expect(analyzeKoreanPron('회의').pron).toBe('[회이]');
    const full = analyzeKoreanPron('서울역에서 한국 요리를 먹고 싶어요');
    expect(full.pron).toBe('[서울려게서 한궁 뇨리를 먹꼬 시퍼요]');
    expect(full.segments.map((s) => s.pronounced).join('')).toBe('서울려게서 한궁 뇨리를 먹꼬 시퍼요');
  });

  it('analyzes all 175 curriculum vocabulary items cleanly without errors', () => {
    const vocab = getAllVocab();
    expect(vocab.length).toBe(175);
    for (const item of vocab) {
      const res = analyzeKoreanPron(item.ko);
      expect(res.pron.startsWith('[') && res.pron.endsWith(']')).toBe(true);
      expect(res.segments.length).toBeGreaterThan(0);
    }
  });
});
