import { describe, expect, it } from 'vitest';
import { matchKoreanSpeech } from '../speechMatcher';

describe('speechMatcher', () => {
  it('scores liaison-equivalent pronunciation at 100%', () => {
    const res = matchKoreanSpeech('한국어가 좋아요', '한구거가 조아요');
    expect(res.score).toBe(100);
    expect(res.passed).toBe(true);
  });

  it('handles numeral normalization seamlessly', () => {
    const res = matchKoreanSpeech('10만 원만 환전할게요', '십만 원만 환전할게요');
    expect(res.score).toBe(100);
    expect(res.passed).toBe(true);
  });

  it('identifies missing or substituted syllables accurately', () => {
    const res = matchKoreanSpeech('안녕하세요 만나서 반갑습니다', '안녕하세요');
    expect(res.passed).toBe(false);
    expect(res.diff.some((c) => c.status === 'missing')).toBe(true);
  });
});
