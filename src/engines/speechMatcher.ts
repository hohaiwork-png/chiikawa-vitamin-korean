import { analyzeKoreanPron } from './pronunciationEngine';

export interface DiffCell {
  char: string;
  status: 'matched' | 'substituted' | 'missing' | 'extra';
  spoken?: string;
}

export interface SpeechMatchResult {
  score: number; // 0..100
  passed: boolean;
  targetPron: string;
  spokenPron: string;
  diff: DiffCell[];
  feedbackVi: string;
}

const DIGIT_TO_KO: Record<string, string> = {
  '10만': '십만',
  '10': '십',
  '1': '일',
  '2': '이',
  '3': '삼',
  '4': '사',
  '5': '오',
  '6': '육',
  '7': '칠',
  '8': '팔',
  '9': '구',
};

function normalizeKoreanSpeech(input: string): string {
  let s = (input || '').trim();
  // Map common standalone numbers so STT outputs like "7시" or "10만" align smoothly
  s = s.replace(/10만/g, DIGIT_TO_KO['10만']);
  s = s.replace(/1년/g, '일년');
  s = s.replace(/7시/g, '일곱시');
  s = s.replace(/9시/g, '아홉시');
  s = s.replace(/1시/g, '한시');
  s = s.replace(/2시/g, '두시');
  s = s.replace(/3시/g, '세시');
  const pron = analyzeKoreanPron(s).rawPron || s;
  return pron.replace(/[^가-힣0-9]/g, '');
}

/**
 * Phoneme-aware Levenshtein alignment between spoken transcript and target Korean sentence.
 * Normalizes both strings through analyzeKoreanPron() so liaison & assimilation
 * (e.g. 한국어가 좋아요 vs 한구거가 조아요) are scored fairly.
 */
export function matchKoreanSpeech(targetKo: string, spokenKo: string): SpeechMatchResult {
  const targetClean = (targetKo || '').replace(/\[.*?\]/g, '').trim();
  const targetPronFull = analyzeKoreanPron(targetClean).rawPron;
  const spokenPronFull = analyzeKoreanPron(spokenKo || '').rawPron;

  const a = Array.from(normalizeKoreanSpeech(targetClean));
  const b = Array.from(normalizeKoreanSpeech(spokenKo || ''));

  if (a.length === 0) {
    return {
      score: 0,
      passed: false,
      targetPron: targetPronFull,
      spokenPron: spokenPronFull,
      diff: [],
      feedbackVi: 'Không có câu mẫu để so sánh.',
    };
  }

  if (b.length === 0) {
    return {
      score: 0,
      passed: false,
      targetPron: targetPronFull,
      spokenPron: '',
      diff: a.map((char) => ({ char, status: 'missing' })),
      feedbackVi: 'Mic chưa nghe thấy tiếng Hàn — hãy thử nói gần mic và rõ hơn nhé!',
    };
  }

  // Standard DP Levenshtein matrix
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  // Backtrack alignment
  const diff: DiffCell[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      diff.unshift({ char: a[i - 1], status: 'matched', spoken: b[j - 1] });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      diff.unshift({ char: a[i - 1], status: 'substituted', spoken: b[j - 1] });
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      diff.unshift({ char: a[i - 1], status: 'missing' });
      i--;
    } else {
      diff.unshift({ char: b[j - 1], status: 'extra', spoken: b[j - 1] });
      j--;
    }
  }

  const dist = dp[m][n];
  const score = Math.max(0, Math.min(100, Math.round((1 - dist / Math.max(m, n)) * 100)));
  const passed = score >= 68;

  let feedbackVi = '';
  if (score >= 90) {
    feedbackVi = `🎉 Yaha~! Khớp ${score}% — Phát âm chuẩn như người bản xứ luôn!`;
  } else if (score >= 68) {
    feedbackVi = `✨ Khớp ${score}% — Rõ ràng và tự nhiên lắm! Thử chú ý các âm tiết tô vàng nhé.`;
  } else {
    feedbackVi = `💬 Khớp ${score}% — Nghe lại bản chậm 0.7x rồi đọc lại cùng Hachiware nhé!`;
  }

  return {
    score,
    passed,
    targetPron: targetPronFull,
    spokenPron: spokenPronFull,
    diff,
    feedbackVi,
  };
}
