export const CHO = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ',
  'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
] as const;

export const JUNG = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ',
  'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ',
  'ㅡ', 'ㅢ', 'ㅣ',
] as const;

export const JONG = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ',
  'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ',
  'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
] as const;

export interface HangulParts {
  cho: number;
  jung: number;
  jong: number;
}

export interface PronunciationSegment {
  original: string;
  pronounced: string;
  changed: boolean;
  rule?: string;
}

export interface PronunciationAnalysis {
  pron: string;
  rawPron: string;
  rules: string[];
  changed: boolean;
  segments: PronunciationSegment[];
}

export function decomposeSyl(ch: string): HangulParts | null {
  if (!ch) return null;
  const code = ch.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return null;
  const off = code - 0xac00;
  return {
    cho: Math.floor(off / 588),
    jung: Math.floor((off % 588) / 28),
    jong: off % 28,
  };
}

export function composeSyl(cho: number, jung: number, jong: number): string {
  return String.fromCharCode(0xac00 + cho * 588 + jung * 28 + jong);
}

/**
 * Verified Standard Dictionary Pronunciation Lexicon (표준국어대사전)
 * Covers high-frequency Sino-Korean tensification, ㄴ-insertion compounds,
 * irregular double-patchim words, and curriculum-specific exceptions.
 */
export const VERIFIED_PRON_LEXICON: Record<string, { pron: string; rules: string[] }> = {
  // ㄴ 첨가 (N-insertion) & compounds
  '서울역': { pron: '서울력', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Nhũ âm hóa (유음화)'] },
  '한국 요리': { pron: '한궁 뇨리', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Biến âm mũi (비음화)'] },
  '한국요리': { pron: '한궁뇨리', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Biến âm mũi (비음화)'] },
  '색연필': { pron: '생년필', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Biến âm mũi (비음화)'] },
  '식용유': { pron: '시굥뉴', rules: ['Nối âm (연음법칙)', 'Thêm âm ㄴ (ㄴ 첨가)'] },
  '영업용': { pron: '영엄뇽', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Biến âm mũi (비음화)'] },
  '내복약': { pron: '내봉냑', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Biến âm mũi (비음화)'] },
  '한여름': { pron: '한녀름', rules: ['Thêm âm ㄴ (ㄴ 첨가)'] },
  '물약': { pron: '물략', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Nhũ âm hóa (유음화)'] },
  '집안일': { pron: '지반닐', rules: ['Nối âm (연음법칙)', 'Thêm âm ㄴ (ㄴ 첨가)'] },
  '할 일': { pron: '할 릴', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Nhũ âm hóa (유음화)'] },
  '무슨 일': { pron: '무슨 닐', rules: ['Thêm âm ㄴ (ㄴ 첨가)'] },
  '꽃잎': { pron: '꼰닙', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Biến âm mũi (비음화)'] },

  // Sino-Korean tensification & month/number exceptions
  '한자': { pron: '한짜', rules: ['Căng âm Hán-Hàn (경음화)'] },
  '사건': { pron: '사껀', rules: ['Căng âm Hán-Hàn (경음화)'] },
  '효과': { pron: '효꽈', rules: ['Căng âm Hán-Hàn (경음화)'] },
  '갈등': { pron: '갈뜽', rules: ['Căng âm Hán-Hàn (경음화)'] },
  '발전': { pron: '발쩐', rules: ['Căng âm Hán-Hàn (경음화)'] },
  '결정': { pron: '결쩡', rules: ['Căng âm Hán-Hàn (경음화)'] },
  '지하철역': { pron: '지하철력', rules: ['Thêm âm ㄴ (ㄴ 첨가)', 'Nhũ âm hóa (유음화)'] },
  '시월': { pron: '시월', rules: [] },
  '유월': { pron: '유월', rules: [] },
  '10월': { pron: '시월', rules: ['Đọc tháng đặc biệt (10월→시월)'] },
  '6월': { pron: '유월', rules: ['Đọc tháng đặc biệt (6월→유월)'] },

  // Double-patchim & verbal tensification exceptions
  '밟다': { pron: '밥따', rules: ['Rút gọn patchim kép (ㄼ→ㅂ)', 'Căng âm hóa (경음화)'] },
  '밟고': { pron: '밥꼬', rules: ['Rút gọn patchim kép (ㄼ→ㅂ)', 'Căng âm hóa (경음화)'] },
  '넓둥글다': { pron: '넙뚱글다', rules: ['Rút gọn patchim kép (ㄼ→ㅂ)', 'Căng âm hóa (경음화)'] },
  '맑고': { pron: '말꼬', rules: ['Patchim kép ㄺ+ㄱ→ㄹ+ㄲ', 'Căng âm hóa (경음화)'] },
  '읽고': { pron: '일꼬', rules: ['Patchim kép ㄺ+ㄱ→ㄹ+ㄲ', 'Căng âm hóa (경음화)'] },
  '읽다': { pron: '익따', rules: ['Rút gọn patchim kép (ㄺ→ㄱ)', 'Căng âm hóa (경음화)'] },
  '읽어요': { pron: '일거요', rules: ['Nối âm patchim kép (연음)'] },
  '없다': { pron: '업따', rules: ['Rút gọn patchim kép (ㅄ→ㅂ)', 'Căng âm hóa (경음화)'] },
  '없어요': { pron: '업써요', rules: ['Nối âm patchim kép (연음)'] },
  '앉다': { pron: '안따', rules: ['Rút gọn patchim kép (ㄵ→ㄴ)', 'Căng âm hóa (경음화)'] },
  '앉아요': { pron: '안자요', rules: ['Nối âm patchim kép (연음)'] },
  '여덟': { pron: '여덜', rules: ['Rút gọn patchim kép (ㄼ→ㄹ)'] },
  '신고': { pron: '신꼬', rules: ['Căng âm động từ (경음화)'] },
  '감기': { pron: '감기', rules: [] },

  // Grammar phrases with -(으)ㄹ tensification
  '할 수 있어요': { pron: '할 쑤 이써요', rules: ['Căng âm sau -(으)ㄹ (경음화)', 'Nối âm (연음법칙)'] },
  '할 거예요': { pron: '할 꺼예요', rules: ['Căng âm sau -(으)ㄹ (경음화)'] },
  '갈 거예요': { pron: '갈 꺼예요', rules: ['Căng âm sau -(으)ㄹ (경음화)'] },
  '볼 거예요': { pron: '볼 꺼예요', rules: ['Căng âm sau -(으)ㄹ (경음화)'] },
  '먹을 거예요': { pron: '머글 꺼예요', rules: ['Nối âm (연음법칙)', 'Căng âm sau -(으)ㄹ (경음화)'] },
  '읽을 거예요': { pron: '일글 꺼예요', rules: ['Nối âm patchim kép (연음)', 'Căng âm sau -(으)ㄹ (경음화)'] },
  '환전할게요': { pron: '환저날께요', rules: ['Nối âm (연음법칙)', 'Căng âm sau -(으)ㄹ (경음화)'] },
  '작은 것 같아요': { pron: '자근 걷 까타요', rules: ['Nối âm (연음법칙)', 'Âm cuối đại diện (끝소리)', 'Căng âm hóa (경음화)'] },
  '몇 시': { pron: '멷 씨', rules: ['Âm cuối đại diện (끝소리)', 'Căng âm hóa (경음화)'] },
  '몇 월': { pron: '며둴', rules: ['Nối âm (연음법칙)'] },
  '몇 번': { pron: '멷 뻔', rules: ['Âm cuối đại diện (끝소리)', 'Căng âm hóa (경음화)'] },

  // ㅢ pronunciation
  '회의': { pron: '회이', rules: ['Nguyên âm ㅢ giữa/cuối từ → [이]'] },
  '민주주의': { pron: '민주주이', rules: ['Nguyên âm ㅢ giữa/cuối từ → [이]'] },
  '주의': { pron: '주이', rules: ['Nguyên âm ㅢ giữa/cuối từ → [이]'] },
  '편의점': { pron: '펴늬점', rules: ['Nối âm (연음법칙)'] },
  '한국의': { pron: '한구게', rules: ['Nối âm (연음법칙)', 'Trợ từ sở hữu 의 → [에]'] },

  // Sino-Korean ㄹ exceptions (비음화 instead of 유음화)
  '생산량': { pron: '생산냥', rules: ['Biến âm mũi ngoại lệ (비음화)'] },
  '의견란': { pron: '의견난', rules: ['Biến âm mũi ngoại lệ (비음화)'] },
  '임진란': { pron: '임진난', rules: ['Biến âm mũi ngoại lệ (비음화)'] },
};

const TENSE_MAP: Record<string, string> = { ㄱ: 'ㄲ', ㄷ: 'ㄸ', ㅂ: 'ㅃ', ㅅ: 'ㅆ', ㅈ: 'ㅉ' };
const ASP_MAP: Record<string, string> = { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅂ: 'ㅍ', ㅈ: 'ㅊ' };
const REP_K = new Set(['ㄱ', 'ㄲ', 'ㅋ', 'ㄳ', 'ㄺ']);
const REP_T = new Set(['ㄷ', 'ㅌ', 'ㅅ', 'ㅆ', 'ㅈ', 'ㅊ', 'ㅎ']);
const REP_P = new Set(['ㅂ', 'ㅍ', 'ㅄ', 'ㄿ']);

const DOUBLE_LIAISON: Record<string, [string, string]> = {
  ㄳ: ['ㄱ', 'ㅆ'],
  ㄵ: ['ㄴ', 'ㅈ'],
  ㄺ: ['ㄹ', 'ㄱ'],
  ㄻ: ['ㄹ', 'ㅁ'],
  ㄼ: ['ㄹ', 'ㅂ'],
  ㄽ: ['ㄹ', 'ㅆ'],
  ㄾ: ['ㄹ', 'ㅌ'],
  ㄿ: ['ㄹ', 'ㅍ'],
  ㅄ: ['ㅂ', 'ㅆ'],
};

const DOUBLE_SIMPLIFY: Record<string, string> = {
  ㄳ: 'ㄱ',
  ㄵ: 'ㄴ',
  ㄶ: 'ㄴ',
  ㄺ: 'ㄱ',
  ㄻ: 'ㅁ',
  ㄼ: 'ㄹ',
  ㄽ: 'ㄹ',
  ㄾ: 'ㄹ',
  ㄿ: 'ㅂ',
  ㅀ: 'ㄹ',
  ㅄ: 'ㅂ',
};

const FINAL_NEUTRALIZE: Record<string, string> = {
  ㄲ: 'ㄱ',
  ㅋ: 'ㄱ',
  ㅅ: 'ㄷ',
  ㅆ: 'ㄷ',
  ㅈ: 'ㄷ',
  ㅊ: 'ㄷ',
  ㅌ: 'ㄷ',
  ㅎ: 'ㄷ',
  ㅍ: 'ㅂ',
};

const IOTIZED_VOWELS = new Set(['ㅣ', 'ㅑ', 'ㅕ', 'ㅛ', 'ㅠ']);

const N_INSERTION_TRIGGERS = new Set([
  '역', '요리', '연필', '약', '여름', '여행', '용', '유', '열', '잎',
]);

function choIdx(ch: string): number {
  return CHO.indexOf(ch as (typeof CHO)[number]);
}

function jungIdx(ch: string): number {
  return JUNG.indexOf(ch as (typeof JUNG)[number]);
}

function jongIdx(ch: string): number {
  return JONG.indexOf(ch as (typeof JONG)[number]);
}

function applyLexiconSegments(text: string): {
  replaced: string;
  lexiconRules: string[];
  matched: boolean;
} {
  if (VERIFIED_PRON_LEXICON[text]) {
    return {
      replaced: VERIFIED_PRON_LEXICON[text].pron,
      lexiconRules: [...VERIFIED_PRON_LEXICON[text].rules],
      matched: true,
    };
  }
  // Phrase-level partial replacement for well-known multi-word/compound exceptions
  let working = text;
  const rules: string[] = [];
  let matched = false;
  const keys = Object.keys(VERIFIED_PRON_LEXICON).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (key.length >= 2 && working.includes(key)) {
      const entry = VERIFIED_PRON_LEXICON[key];
      if (entry.pron !== key) {
        working = working.split(key).join(entry.pron);
        rules.push(...entry.rules);
        matched = true;
      }
    }
  }
  return { replaced: working, lexiconRules: rules, matched };
}

/**
 * Standard Korean Pronunciation Engine (표준 발음법 v2)
 * Handles: Lexicon overrides, ㄴ-insertion, palatalization, ㅎ deletion & aspiration,
 * double-patchim liaison & simplification (incl. ㄺ+ㄱ→ㄹ+ㄲ), liaison, syllable-final
 * neutralization (7 representative sounds), liquidization, nasalization (incl. ㄱ/ㄷ/ㅂ+ㄹ),
 * tensification (incl. -(으)ㄹ + 수/것/거예요/게), and ㅢ rules.
 */
export function analyzeKoreanPron(rawText: string): PronunciationAnalysis {
  const cleaned = (rawText || '')
    .replace(/\[.*?\]/g, '')
    .replace(/\(.*?\)/g, '')
    .trim();
  if (!cleaned) {
    return { pron: '', rawPron: '', rules: [], changed: false, segments: [] };
  }

  // Exact match in verified dictionary lexicon
  const exact = VERIFIED_PRON_LEXICON[cleaned];
  if (exact) {
    const origChars = Array.from(cleaned);
    const pronChars = Array.from(exact.pron);
    const segments: PronunciationSegment[] = origChars.map((ch, i) => {
      const p = pronChars[i] ?? ch;
      return {
        original: ch,
        pronounced: p,
        changed: p !== ch,
        rule: p !== ch ? exact.rules[0] : undefined,
      };
    });
    return {
      pron: `[${exact.pron}]`,
      rawPron: exact.pron,
      rules: exact.rules,
      changed: exact.pron !== cleaned,
      segments,
    };
  }

  const origChars = Array.from(cleaned);
  const { replaced, lexiconRules } = applyLexiconSegments(cleaned);
  const chars = Array.from(replaced);
  const syls: (HangulParts | null)[] = chars.map((ch) => decomposeSyl(ch));
  const rulesSet = new Set<string>(lexiconRules);
  const sylRuleTags: (string | undefined)[] = new Array(chars.length).fill(undefined);

  const tag = (idx: number, rule: string) => {
    rulesSet.add(rule);
    if (!sylRuleTags[idx]) sylRuleTags[idx] = rule;
  };

  // Pass 1: Cross-word -(으)ㄹ tensification (e.g., 할 수, 할 거예요, 갈 것)
  for (let i = 0; i < syls.length - 2; i++) {
    const a = syls[i];
    const space = chars[i + 1];
    const b = syls[i + 2];
    if (a && space === ' ' && b && JONG[a.jong] === 'ㄹ') {
      const nextWord = chars.slice(i + 2, i + 5).join('');
      const bCho = CHO[b.cho];
      if (
        TENSE_MAP[bCho] &&
        (nextWord.startsWith('수') ||
          nextWord.startsWith('것') ||
          nextWord.startsWith('거예요') ||
          nextWord.startsWith('게'))
      ) {
        b.cho = choIdx(TENSE_MAP[bCho]);
        tag(i + 2, 'Căng âm sau -(으)ㄹ (경음화)');
      }
    }
  }

  // Pass 2: Adjacent syllable phonological rules
  for (let i = 0; i < syls.length; i++) {
    const a = syls[i];
    if (!a) continue;

    // 2a. ㅢ pronunciation in non-initial syllable of a word (e.g. 회의 -> 회이)
    const prevIsHangul = i > 0 && syls[i - 1] !== null;
    if (prevIsHangul && JUNG[a.jung] === 'ㅢ' && CHO[a.cho] === 'ㅇ') {
      const nextIsBoundary = i === syls.length - 1 || syls[i + 1] === null;
      if (nextIsBoundary && chars[i] === '의' && i >= 2) {
        // Could be possessive 의 or noun-ending 의 (default to 이 unless preceded by space)
        a.jung = jungIdx('ㅣ');
        tag(i, 'Nguyên âm ㅢ giữa/cuối từ → [이]');
      } else if (!nextIsBoundary) {
        a.jung = jungIdx('ㅣ');
        tag(i, 'Nguyên âm ㅢ giữa/cuối từ → [이]');
      }
    }

    const b = i + 1 < syls.length ? syls[i + 1] : null;

    // If word boundary or non-Hangul follows: neutralize final patchim (음절의 끝소리 규칙 / 자음군 단순화)
    if (!b) {
      if (a.jong !== 0) {
        const jStr = JONG[a.jong];
        if (DOUBLE_SIMPLIFY[jStr]) {
          a.jong = jongIdx(DOUBLE_SIMPLIFY[jStr]);
          tag(i, 'Rút gọn patchim kép (자음군 단순화)');
        } else if (FINAL_NEUTRALIZE[jStr]) {
          a.jong = jongIdx(FINAL_NEUTRALIZE[jStr]);
          tag(i, 'Âm cuối đại diện (끝소리)');
        }
      }
      continue;
    }

    if (a.jong === 0) continue;

    let jStr: string = JONG[a.jong];
    let cStr: string = CHO[b.cho];
    const vStr: string = JUNG[b.jung];

    // 1. Compound ㄴ 첨가 (N-insertion) when trigger morpheme follows
    if (cStr === 'ㅇ' && IOTIZED_VOWELS.has(vStr)) {
      const rest = chars.slice(i + 1, i + 3).join('');
      if (N_INSERTION_TRIGGERS.has(chars[i + 1]) || N_INSERTION_TRIGGERS.has(rest)) {
        b.cho = choIdx('ㄴ');
        cStr = 'ㄴ';
        tag(i + 1, 'Thêm âm ㄴ (ㄴ 첨가)');
      }
    }

    // 2. Palatalization (구개음화): ㄷ/ㅌ + 이/히 → 지/치
    if ((jStr === 'ㄷ' || jStr === 'ㅌ') && cStr === 'ㅇ' && vStr === 'ㅣ') {
      a.jong = 0;
      b.cho = choIdx(jStr === 'ㄷ' ? 'ㅈ' : 'ㅊ');
      tag(i + 1, 'Ngạc âm hóa (구개음화)');
      continue;
    }
    if (jStr === 'ㄷ' && cStr === 'ㅎ' && vStr === 'ㅣ') {
      a.jong = 0;
      b.cho = choIdx('ㅊ');
      tag(i + 1, 'Ngạc âm hóa (구개음화)');
      continue;
    }

    // 3. ㅎ silent before ㅇ (ㅎ 탈락)
    if ((jStr === 'ㅎ' || jStr === 'ㄶ' || jStr === 'ㅀ') && cStr === 'ㅇ') {
      a.jong = jStr === 'ㄶ' ? jongIdx('ㄴ') : jStr === 'ㅀ' ? jongIdx('ㄹ') : 0;
      tag(i, 'ㅎ câm (ㅎ 탈락)');
      continue;
    }

    // 4. Aspiration (거센소리되기): ㅎ/ㄶ/ㅀ + ㄱ/ㄷ/ㅂ/ㅈ OR ㄱ/ㄷ/ㅂ/ㅈ/ㄺ/ㄼ/ㄵ + ㅎ
    if ((jStr === 'ㅎ' || jStr === 'ㄶ' || jStr === 'ㅀ') && ASP_MAP[cStr]) {
      a.jong = jStr === 'ㄶ' ? jongIdx('ㄴ') : jStr === 'ㅀ' ? jongIdx('ㄹ') : 0;
      b.cho = choIdx(ASP_MAP[cStr]);
      tag(i + 1, 'Bật hơi hóa (거센소리되기)');
      continue;
    }
    if (cStr === 'ㅎ') {
      if (jStr === 'ㄱ' || jStr === 'ㄷ' || jStr === 'ㅂ' || jStr === 'ㅈ') {
        a.jong = 0;
        b.cho = choIdx(ASP_MAP[jStr]);
        tag(i + 1, 'Bật hơi hóa (거센소리되기)');
        continue;
      }
      if (jStr === 'ㄺ') {
        a.jong = jongIdx('ㄹ');
        b.cho = choIdx('ㅋ');
        tag(i + 1, 'Bật hơi hóa (거센소리되기)');
        continue;
      }
      if (jStr === 'ㄵ') {
        a.jong = jongIdx('ㄴ');
        b.cho = choIdx('ㅊ');
        tag(i + 1, 'Bật hơi hóa (거센소리되기)');
        continue;
      }
      if (jStr === 'ㄼ') {
        a.jong = jongIdx('ㄹ');
        b.cho = choIdx('ㅍ');
        tag(i + 1, 'Bật hơi hóa (거센소리되기)');
        continue;
      }
    }

    // 5. Liaison (연음법칙): patchim + ㅇ (except ㅇ)
    if (cStr === 'ㅇ' && jStr !== 'ㅇ') {
      if (DOUBLE_LIAISON[jStr]) {
        const [stay, move] = DOUBLE_LIAISON[jStr];
        a.jong = jongIdx(stay);
        b.cho = choIdx(move);
        tag(i + 1, 'Nối âm patchim kép (연음)');
      } else {
        const moveCho = choIdx(jStr);
        if (moveCho !== -1) {
          a.jong = 0;
          b.cho = moveCho;
          tag(i + 1, 'Nối âm (연음법칙)');
        }
      }
      continue;
    }

    // 6. Double-patchim simplification before consonants
    if (jStr === 'ㄺ' && cStr === 'ㄱ') {
      // Special rule: ㄺ before ㄱ stays ㄹ and tensifies ㄱ -> ㄲ (읽고 [일꼬])
      a.jong = jongIdx('ㄹ');
      b.cho = choIdx('ㄲ');
      tag(i + 1, 'Patchim kép ㄺ+ㄱ→ㄹ+ㄲ');
      continue;
    }
    if (DOUBLE_SIMPLIFY[jStr]) {
      a.jong = jongIdx(DOUBLE_SIMPLIFY[jStr]);
      jStr = JONG[a.jong];
      tag(i, 'Rút gọn patchim kép (자음군 단순화)');
    }

    // 7. Liquidization (유음화): ㄴ+ㄹ or ㄹ+ㄴ → ㄹ+ㄹ
    if ((jStr === 'ㄴ' && cStr === 'ㄹ') || (jStr === 'ㄹ' && cStr === 'ㄴ')) {
      a.jong = jongIdx('ㄹ');
      b.cho = choIdx('ㄹ');
      tag(i + 1, 'Nhũ âm hóa (유음화)');
      continue;
    }

    // 8. Nasalization (비음화):
    //    (a) ㄱ/ㄷ/ㅂ + ㄴ/ㅁ → ㅇ/ㄴ/ㅁ + ㄴ/ㅁ
    //    (b) ㄱ/ㄷ/ㅂ + ㄹ → ㅇ/ㄴ/ㅁ + ㄴ (e.g., 국립 [궁닙], 협력 [혐녁])
    //    (c) ㅁ/ㅇ + ㄹ → ㅁ/ㅇ + ㄴ (e.g., 종로 [종노], 심리 [심니])
    if (cStr === 'ㄴ' || cStr === 'ㅁ') {
      if (REP_P.has(jStr)) {
        a.jong = jongIdx('ㅁ');
        tag(i, 'Biến âm mũi (비음화)');
        continue;
      }
      if (REP_K.has(jStr)) {
        a.jong = jongIdx('ㅇ');
        tag(i, 'Biến âm mũi (비음화)');
        continue;
      }
      if (REP_T.has(jStr)) {
        a.jong = jongIdx('ㄴ');
        tag(i, 'Biến âm mũi (비음화)');
        continue;
      }
    }
    if (cStr === 'ㄹ') {
      if (REP_K.has(jStr)) {
        a.jong = jongIdx('ㅇ');
        b.cho = choIdx('ㄴ');
        tag(i + 1, 'Biến âm mũi (비음화)');
        continue;
      }
      if (REP_P.has(jStr)) {
        a.jong = jongIdx('ㅁ');
        b.cho = choIdx('ㄴ');
        tag(i + 1, 'Biến âm mũi (비음화)');
        continue;
      }
      if (REP_T.has(jStr)) {
        a.jong = jongIdx('ㄴ');
        b.cho = choIdx('ㄴ');
        tag(i + 1, 'Biến âm mũi (비음화)');
        continue;
      }
      if (jStr === 'ㅁ' || jStr === 'ㅇ') {
        b.cho = choIdx('ㄴ');
        tag(i + 1, 'Biến âm mũi (비음화)');
        continue;
      }
    }

    // 9. Tensification (경음화): ㄱ/ㄷ/ㅂ + ㄱ/ㄷ/ㅂ/ㅅ/ㅈ → tense
    if ((REP_K.has(jStr) || REP_T.has(jStr) || REP_P.has(jStr)) && TENSE_MAP[cStr]) {
      if (FINAL_NEUTRALIZE[jStr]) {
        a.jong = jongIdx(FINAL_NEUTRALIZE[jStr]);
      }
      b.cho = choIdx(TENSE_MAP[cStr]);
      tag(i + 1, 'Căng âm hóa (경음화)');
      continue;
    }

    // 10. General final neutralization before any remaining consonant (e.g., 옷만 already handled above, 밭도 handled above)
    if (FINAL_NEUTRALIZE[jStr]) {
      a.jong = jongIdx(FINAL_NEUTRALIZE[jStr]);
      tag(i, 'Âm cuối đại diện (끝소리)');
    }
  }

  const outChars = syls.map((s, idx) => (s ? composeSyl(s.cho, s.jung, s.jong) : chars[idx]));
  const rawPron = outChars.join('');

  const segments: PronunciationSegment[] = outChars.map((p, idx) => {
    const orig = origChars.length === outChars.length ? origChars[idx] : chars[idx];
    const changed = p !== orig;
    return {
      original: orig,
      pronounced: p,
      changed,
      rule: changed ? sylRuleTags[idx] || Array.from(rulesSet)[0] : undefined,
    };
  });

  return {
    pron: `[${rawPron}]`,
    rawPron,
    rules: Array.from(rulesSet),
    changed: rawPron !== cleaned,
    segments,
  };
}

export function naverDictUrl(koText: string): string {
  const clean = (koText || '').replace(/\[.*?\]/g, '').replace(/\(.*?\)/g, '').trim();
  return `https://ko.dict.naver.com/#/search?query=${encodeURIComponent(clean)}`;
}
