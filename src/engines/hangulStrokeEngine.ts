import { CHO, JONG, JUNG, decomposeSyl } from './pronunciationEngine';

export interface Point2D {
  x: number;
  y: number;
}

export interface GuideStroke {
  order: number;
  jamo: string;
  role: 'cho' | 'jung' | 'jong';
  /** Normalized [0..1] coordinates inside a square syllable box */
  points: Point2D[];
}

export interface UserStroke {
  color: string;
  size: number;
  points: Point2D[];
}

export interface HandwritingGrade {
  score: number; // 0..100
  stars: 1 | 2 | 3;
  coverageScore: number;
  strokeCountScore: number;
  directionScore: number;
  feedbackVi: string;
  tips: string[];
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Standard Korean stroke order paths for each basic Jamo in normalized [0..1, 0..1] box.
 * Every stroke follows standard left-to-right, top-to-bottom Hangul calligraphy order.
 */
const JAMO_STROKES: Record<string, Point2D[][]> = {
  // Basic consonants (14)
  ㄱ: [
    [{ x: 0.15, y: 0.2 }, { x: 0.85, y: 0.2 }, { x: 0.85, y: 0.85 }],
  ],
  ㄴ: [
    [{ x: 0.2, y: 0.15 }, { x: 0.2, y: 0.82 }, { x: 0.88, y: 0.82 }],
  ],
  ㄷ: [
    [{ x: 0.2, y: 0.18 }, { x: 0.85, y: 0.18 }],
    [{ x: 0.2, y: 0.18 }, { x: 0.2, y: 0.82 }, { x: 0.88, y: 0.82 }],
  ],
  ㄹ: [
    [{ x: 0.18, y: 0.16 }, { x: 0.84, y: 0.16 }, { x: 0.84, y: 0.48 }],
    [{ x: 0.18, y: 0.48 }, { x: 0.84, y: 0.48 }],
    [{ x: 0.18, y: 0.48 }, { x: 0.18, y: 0.84 }, { x: 0.86, y: 0.84 }],
  ],
  ㅁ: [
    [{ x: 0.2, y: 0.18 }, { x: 0.2, y: 0.84 }],
    [{ x: 0.2, y: 0.18 }, { x: 0.82, y: 0.18 }, { x: 0.82, y: 0.84 }],
    [{ x: 0.2, y: 0.84 }, { x: 0.82, y: 0.84 }],
  ],
  ㅂ: [
    [{ x: 0.22, y: 0.14 }, { x: 0.22, y: 0.86 }],
    [{ x: 0.78, y: 0.14 }, { x: 0.78, y: 0.86 }],
    [{ x: 0.22, y: 0.52 }, { x: 0.78, y: 0.52 }],
    [{ x: 0.22, y: 0.86 }, { x: 0.78, y: 0.86 }],
  ],
  ㅅ: [
    [{ x: 0.52, y: 0.14 }, { x: 0.42, y: 0.52 }, { x: 0.14, y: 0.86 }],
    [{ x: 0.48, y: 0.45 }, { x: 0.86, y: 0.86 }],
  ],
  ㅇ: [
    [
      { x: 0.5, y: 0.14 },
      { x: 0.22, y: 0.28 },
      { x: 0.16, y: 0.52 },
      { x: 0.26, y: 0.78 },
      { x: 0.5, y: 0.86 },
      { x: 0.76, y: 0.76 },
      { x: 0.84, y: 0.5 },
      { x: 0.74, y: 0.24 },
      { x: 0.5, y: 0.14 },
    ],
  ],
  ㅈ: [
    [{ x: 0.16, y: 0.2 }, { x: 0.84, y: 0.2 }],
    [{ x: 0.52, y: 0.2 }, { x: 0.38, y: 0.58 }, { x: 0.16, y: 0.86 }],
    [{ x: 0.48, y: 0.46 }, { x: 0.84, y: 0.86 }],
  ],
  ㅊ: [
    [{ x: 0.42, y: 0.1 }, { x: 0.58, y: 0.1 }],
    [{ x: 0.16, y: 0.28 }, { x: 0.84, y: 0.28 }],
    [{ x: 0.52, y: 0.28 }, { x: 0.38, y: 0.62 }, { x: 0.16, y: 0.88 }],
    [{ x: 0.48, y: 0.52 }, { x: 0.84, y: 0.88 }],
  ],
  ㅋ: [
    [{ x: 0.16, y: 0.18 }, { x: 0.84, y: 0.18 }, { x: 0.84, y: 0.86 }],
    [{ x: 0.18, y: 0.52 }, { x: 0.82, y: 0.52 }],
  ],
  ㅌ: [
    [{ x: 0.2, y: 0.16 }, { x: 0.84, y: 0.16 }],
    [{ x: 0.2, y: 0.5 }, { x: 0.8, y: 0.5 }],
    [{ x: 0.2, y: 0.16 }, { x: 0.2, y: 0.84 }, { x: 0.86, y: 0.84 }],
  ],
  ㅍ: [
    [{ x: 0.16, y: 0.2 }, { x: 0.84, y: 0.2 }],
    [{ x: 0.34, y: 0.2 }, { x: 0.34, y: 0.82 }],
    [{ x: 0.66, y: 0.2 }, { x: 0.66, y: 0.82 }],
    [{ x: 0.16, y: 0.82 }, { x: 0.84, y: 0.82 }],
  ],
  ㅎ: [
    [{ x: 0.42, y: 0.1 }, { x: 0.58, y: 0.1 }],
    [{ x: 0.16, y: 0.28 }, { x: 0.84, y: 0.28 }],
    [
      { x: 0.5, y: 0.42 },
      { x: 0.26, y: 0.54 },
      { x: 0.24, y: 0.74 },
      { x: 0.5, y: 0.88 },
      { x: 0.76, y: 0.74 },
      { x: 0.74, y: 0.54 },
      { x: 0.5, y: 0.42 },
    ],
  ],

  // Basic vowels (10)
  ㅏ: [
    [{ x: 0.36, y: 0.08 }, { x: 0.36, y: 0.92 }],
    [{ x: 0.36, y: 0.5 }, { x: 0.84, y: 0.5 }],
  ],
  ㅑ: [
    [{ x: 0.36, y: 0.08 }, { x: 0.36, y: 0.92 }],
    [{ x: 0.36, y: 0.36 }, { x: 0.84, y: 0.36 }],
    [{ x: 0.36, y: 0.64 }, { x: 0.84, y: 0.64 }],
  ],
  ㅓ: [
    [{ x: 0.14, y: 0.5 }, { x: 0.64, y: 0.5 }],
    [{ x: 0.64, y: 0.08 }, { x: 0.64, y: 0.92 }],
  ],
  ㅕ: [
    [{ x: 0.14, y: 0.36 }, { x: 0.64, y: 0.36 }],
    [{ x: 0.14, y: 0.64 }, { x: 0.64, y: 0.64 }],
    [{ x: 0.64, y: 0.08 }, { x: 0.64, y: 0.92 }],
  ],
  ㅗ: [
    [{ x: 0.5, y: 0.15 }, { x: 0.5, y: 0.72 }],
    [{ x: 0.08, y: 0.72 }, { x: 0.92, y: 0.72 }],
  ],
  ㅛ: [
    [{ x: 0.35, y: 0.15 }, { x: 0.35, y: 0.72 }],
    [{ x: 0.65, y: 0.15 }, { x: 0.65, y: 0.72 }],
    [{ x: 0.08, y: 0.72 }, { x: 0.92, y: 0.72 }],
  ],
  ㅜ: [
    [{ x: 0.08, y: 0.28 }, { x: 0.92, y: 0.28 }],
    [{ x: 0.5, y: 0.28 }, { x: 0.5, y: 0.88 }],
  ],
  ㅠ: [
    [{ x: 0.08, y: 0.28 }, { x: 0.92, y: 0.28 }],
    [{ x: 0.35, y: 0.28 }, { x: 0.35, y: 0.88 }],
    [{ x: 0.65, y: 0.28 }, { x: 0.65, y: 0.88 }],
  ],
  ㅡ: [
    [{ x: 0.08, y: 0.52 }, { x: 0.92, y: 0.52 }],
  ],
  ㅣ: [
    [{ x: 0.5, y: 0.08 }, { x: 0.5, y: 0.92 }],
  ],

  // Compound vertical vowels
  ㅐ: [
    [{ x: 0.28, y: 0.08 }, { x: 0.28, y: 0.92 }],
    [{ x: 0.28, y: 0.5 }, { x: 0.74, y: 0.5 }],
    [{ x: 0.74, y: 0.08 }, { x: 0.74, y: 0.92 }],
  ],
  ㅒ: [
    [{ x: 0.28, y: 0.08 }, { x: 0.28, y: 0.92 }],
    [{ x: 0.28, y: 0.36 }, { x: 0.74, y: 0.36 }],
    [{ x: 0.28, y: 0.64 }, { x: 0.74, y: 0.64 }],
    [{ x: 0.74, y: 0.08 }, { x: 0.74, y: 0.92 }],
  ],
  ㅔ: [
    [{ x: 0.1, y: 0.5 }, { x: 0.44, y: 0.5 }],
    [{ x: 0.44, y: 0.08 }, { x: 0.44, y: 0.92 }],
    [{ x: 0.78, y: 0.08 }, { x: 0.78, y: 0.92 }],
  ],
  ㅖ: [
    [{ x: 0.1, y: 0.36 }, { x: 0.44, y: 0.36 }],
    [{ x: 0.1, y: 0.64 }, { x: 0.44, y: 0.64 }],
    [{ x: 0.44, y: 0.08 }, { x: 0.44, y: 0.92 }],
    [{ x: 0.78, y: 0.08 }, { x: 0.78, y: 0.92 }],
  ],
};

const DOUBLE_CONSONANT_SPLIT: Record<string, [string, string]> = {
  ㄲ: ['ㄱ', 'ㄱ'],
  ㄸ: ['ㄷ', 'ㄷ'],
  ㅃ: ['ㅂ', 'ㅂ'],
  ㅆ: ['ㅅ', 'ㅅ'],
  ㅉ: ['ㅈ', 'ㅈ'],
  ㄳ: ['ㄱ', 'ㅅ'],
  ㄵ: ['ㄴ', 'ㅈ'],
  ㄶ: ['ㄴ', 'ㅎ'],
  ㄺ: ['ㄹ', 'ㄱ'],
  ㄻ: ['ㄹ', 'ㅁ'],
  ㄼ: ['ㄹ', 'ㅂ'],
  ㄽ: ['ㄹ', 'ㅅ'],
  ㄾ: ['ㄹ', 'ㅌ'],
  ㄿ: ['ㄹ', 'ㅍ'],
  ㅀ: ['ㄹ', 'ㅎ'],
  ㅄ: ['ㅂ', 'ㅅ'],
};

const WRAP_VOWEL_SPLIT: Record<string, [string, string]> = {
  ㅘ: ['ㅗ', 'ㅏ'],
  ㅙ: ['ㅗ', 'ㅐ'],
  ㅚ: ['ㅗ', 'ㅣ'],
  ㅝ: ['ㅜ', 'ㅓ'],
  ㅞ: ['ㅜ', 'ㅔ'],
  ㅟ: ['ㅜ', 'ㅣ'],
  ㅢ: ['ㅡ', 'ㅣ'],
};

const HORIZONTAL_VOWELS = new Set(['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ']);

function mapPointsToBox(points: Point2D[], box: Box): Point2D[] {
  return points.map((p) => ({
    x: box.x + p.x * box.w,
    y: box.y + p.y * box.h,
  }));
}

function getConsonantStrokesInBox(jamo: string, box: Box): Point2D[][] {
  const pair = DOUBLE_CONSONANT_SPLIT[jamo];
  if (pair) {
    const leftBox: Box = { x: box.x, y: box.y, w: box.w * 0.48, h: box.h };
    const rightBox: Box = { x: box.x + box.w * 0.52, y: box.y, w: box.w * 0.48, h: box.h };
    return [
      ...(JAMO_STROKES[pair[0]] || []).map((pts) => mapPointsToBox(pts, leftBox)),
      ...(JAMO_STROKES[pair[1]] || []).map((pts) => mapPointsToBox(pts, rightBox)),
    ];
  }
  return (JAMO_STROKES[jamo] || []).map((pts) => mapPointsToBox(pts, box));
}

/**
 * Generates deterministic standard Hangul stroke order for ANY Hangul syllable (11,172 blocks)
 * or standalone jamo. Supports all 6 standard Korean syllable block geometries.
 */
export function getSyllableStrokes(ch: string): GuideStroke[] {
  const parts = decomposeSyl(ch);
  if (!parts) {
    // Support standalone jamo (e.g. ㄱ, ㅏ)
    const direct = getConsonantStrokesInBox(ch, { x: 0.14, y: 0.14, w: 0.72, h: 0.72 });
    if (direct.length > 0) {
      return direct.map((points, idx) => ({ order: idx + 1, jamo: ch, role: 'cho', points }));
    }
    return [];
  }

  const cho = CHO[parts.cho];
  const jung = JUNG[parts.jung];
  const jong = JONG[parts.jong];
  const hasJong = parts.jong !== 0;
  const isHoriz = HORIZONTAL_VOWELS.has(jung);
  const wrapPair = WRAP_VOWEL_SPLIT[jung];

  const strokes: GuideStroke[] = [];
  let order = 1;

  const pushGroup = (paths: Point2D[][], jamo: string, role: 'cho' | 'jung' | 'jong') => {
    for (const points of paths) {
      strokes.push({ order: order++, jamo, role, points });
    }
  };

  if (wrapPair) {
    // Compound wrapping vowel: e.g. 과, 권, 의 (with or without patchim)
    const choBox: Box = hasJong
      ? { x: 0.14, y: 0.08, w: 0.44, h: 0.34 }
      : { x: 0.14, y: 0.12, w: 0.48, h: 0.44 };
    const hVowelBox: Box = hasJong
      ? { x: 0.1, y: 0.4, w: 0.56, h: 0.24 }
      : { x: 0.1, y: 0.56, w: 0.58, h: 0.32 };
    const vVowelBox: Box = hasJong
      ? { x: 0.64, y: 0.08, w: 0.26, h: 0.56 }
      : { x: 0.66, y: 0.1, w: 0.24, h: 0.8 };

    pushGroup(getConsonantStrokesInBox(cho, choBox), cho, 'cho');
    pushGroup(
      (JAMO_STROKES[wrapPair[0]] || []).map((pts) => mapPointsToBox(pts, hVowelBox)),
      wrapPair[0],
      'jung',
    );
    pushGroup(
      (JAMO_STROKES[wrapPair[1]] || []).map((pts) => mapPointsToBox(pts, vVowelBox)),
      wrapPair[1],
      'jung',
    );
  } else if (isHoriz) {
    // Horizontal vowel below initial: e.g. 고, 눈, 름
    const choBox: Box = hasJong
      ? { x: 0.2, y: 0.07, w: 0.6, h: 0.33 }
      : { x: 0.18, y: 0.1, w: 0.64, h: 0.46 };
    const vowelBox: Box = hasJong
      ? { x: 0.12, y: 0.4, w: 0.76, h: 0.22 }
      : { x: 0.12, y: 0.56, w: 0.76, h: 0.34 };

    pushGroup(getConsonantStrokesInBox(cho, choBox), cho, 'cho');
    pushGroup(
      (JAMO_STROKES[jung] || []).map((pts) => mapPointsToBox(pts, vowelBox)),
      jung,
      'jung',
    );
  } else {
    // Vertical vowel to the right of initial: e.g. 가, 한, 먹
    const choBox: Box = hasJong
      ? { x: 0.12, y: 0.1, w: 0.46, h: 0.48 }
      : { x: 0.12, y: 0.16, w: 0.48, h: 0.68 };
    const vowelBox: Box = hasJong
      ? { x: 0.6, y: 0.08, w: 0.28, h: 0.52 }
      : { x: 0.62, y: 0.1, w: 0.28, h: 0.8 };

    pushGroup(getConsonantStrokesInBox(cho, choBox), cho, 'cho');
    pushGroup(
      (JAMO_STROKES[jung] || []).map((pts) => mapPointsToBox(pts, vowelBox)),
      jung,
      'jung',
    );
  }

  if (hasJong) {
    const jongBox: Box = { x: 0.18, y: 0.64, w: 0.64, h: 0.3 };
    pushGroup(getConsonantStrokesInBox(jong, jongBox), jong, 'jong');
  }

  return strokes;
}

function rasterizeStrokes(
  strokes: Point2D[][],
  gridSize: number,
  radius: number,
): Uint8Array {
  const grid = new Uint8Array(gridSize * gridSize);
  const paint = (gx: number, gy: number) => {
    const cx = Math.round(gx);
    const cy = Math.round(gy);
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize) {
          grid[ny * gridSize + nx] = 1;
        }
      }
    }
  };

  for (const pts of strokes) {
    if (pts.length === 0) continue;
    if (pts.length === 1) {
      paint(pts[0].x * (gridSize - 1), pts[0].y * (gridSize - 1));
      continue;
    }
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const steps = Math.max(
        6,
        Math.ceil(Math.hypot((b.x - a.x) * gridSize, (b.y - a.y) * gridSize) * 1.5),
      );
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        paint(
          (a.x + (b.x - a.x) * t) * (gridSize - 1),
          (a.y + (b.y - a.y) * t) * (gridSize - 1),
        );
      }
    }
  }
  return grid;
}

function strokeDirectionVector(pts: Point2D[]): { dx: number; dy: number; isLoop: boolean } {
  if (pts.length < 2) return { dx: 0, dy: 0, isLoop: false };
  const first = pts[0];
  const last = pts[pts.length - 1];
  const dx = last.x - first.x;
  const dy = last.y - first.y;
  const chord = Math.hypot(dx, dy);
  let pathLen = 0;
  for (let i = 1; i < pts.length; i++) {
    pathLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  if (pathLen > 0.25 && chord < pathLen * 0.25) {
    return { dx: 0, dy: 0, isLoop: true };
  }
  if (chord < 0.01) return { dx: 0, dy: 0, isLoop: false };
  return { dx: dx / chord, dy: dy / chord, isLoop: false };
}

/**
 * Offline 60fps-friendly Hangul handwriting grader for a single syllable box.
 * Accepts user strokes already normalized into [0..1, 0..1] box coordinates.
 */
export function gradeSyllableHandwriting(
  normalizedUserStrokes: Point2D[][],
  targetChar: string,
): HandwritingGrade {
  const validUser = normalizedUserStrokes.filter((s) => s.length >= 2);
  const guide = getSyllableStrokes(targetChar);

  if (validUser.length === 0 || guide.length === 0) {
    return {
      score: 0,
      stars: 1,
      coverageScore: 0,
      strokeCountScore: 0,
      directionScore: 0,
      feedbackVi: 'Bảng còn trống — hãy viết thử lên ô vuông trước khi chấm nhé!',
      tips: ['Bấm "Xem thứ tự nét" để Chiikawa vẽ mẫu trước nhé.'],
    };
  }

  const GRID = 40;
  const guideStrict = rasterizeStrokes(
    guide.map((g) => g.points),
    GRID,
    1,
  );
  const guideDilated = rasterizeStrokes(
    guide.map((g) => g.points),
    GRID,
    3,
  );
  const userStrict = rasterizeStrokes(validUser, GRID, 1);
  const userDilated = rasterizeStrokes(validUser, GRID, 3);

  let guideTotal = 0;
  let guideCovered = 0;
  let userTotal = 0;
  let userInside = 0;

  for (let i = 0; i < GRID * GRID; i++) {
    if (guideStrict[i]) {
      guideTotal++;
      if (userDilated[i]) guideCovered++;
    }
    if (userStrict[i]) {
      userTotal++;
      if (guideDilated[i]) userInside++;
    }
  }

  const recall = guideTotal > 0 ? guideCovered / guideTotal : 0;
  const precision = userTotal > 0 ? userInside / userTotal : 0;
  const f1 = recall + precision > 0 ? (2 * recall * precision) / (recall + precision) : 0;
  const coverageScore = Math.round(Math.min(100, f1 * 112));

  // Stroke count score (25% weight)
  const diff = Math.abs(validUser.length - guide.length);
  const strokeCountScore = Math.max(0, Math.round(100 - (diff / Math.max(2, guide.length)) * 85));

  // Stroke direction score (20% weight)
  const pairCount = Math.min(validUser.length, guide.length);
  let dirTotal = 0;
  for (let i = 0; i < pairCount; i++) {
    const uVec = strokeDirectionVector(validUser[i]);
    const gVec = strokeDirectionVector(guide[i].points);
    if (gVec.isLoop) {
      dirTotal += uVec.isLoop ? 1 : 0.65;
    } else {
      const cos = uVec.dx * gVec.dx + uVec.dy * gVec.dy;
      dirTotal += Math.max(0, (cos + 1) / 2);
    }
  }
  const directionScore = pairCount > 0 ? Math.round((dirTotal / pairCount) * 100) : 50;

  const rawScore = Math.round(
    coverageScore * 0.65 + strokeCountScore * 0.2 + directionScore * 0.15,
  );
  // Prevent single off-target lines from getting inflated scores via direction/count coincidence
  const score = recall < 0.25 ? Math.min(rawScore, Math.round(coverageScore * 0.8 + 15)) : rawScore;
  const stars: 1 | 2 | 3 = score >= 82 ? 3 : score >= 58 ? 2 : 1;

  const tips: string[] = [];
  if (recall < 0.65) tips.push('Còn thiếu một phần nét chữ — hãy tô trọn các bộ phận phụ âm & nguyên âm.');
  if (precision < 0.6) tips.push('Nét viết hơi lệch khung ô vuông — thử căn giữa ô lưới 원고지 nhé.');
  if (diff >= 2) tips.push(`Chữ "${targetChar}" có chuẩn ${guide.length} nét (bạn viết ${validUser.length} nét).`);
  if (directionScore < 65) tips.push('Chú ý hướng viết chuẩn tiếng Hàn: từ trái sang phải, từ trên xuống dưới.');

  let feedbackVi = '';
  if (stars === 3) {
    feedbackVi = `🎉 Yaha~! Chữ "${targetChar}" chuẩn đẹp (${score}/100)! Chiikawa vỗ tay khen cậu!`;
  } else if (stars === 2) {
    feedbackVi = `✨ Khá tốt (${score}/100)! Viết thêm 1 lần nữa là siêu nét luôn!`;
  } else {
    feedbackVi = `💪 Mới được ${score}/100 — bấm "Xem thứ tự nét" rồi tô lại cùng Chiikawa nhé!`;
  }

  return {
    score,
    stars,
    coverageScore,
    strokeCountScore,
    directionScore,
    feedbackVi,
    tips,
  };
}
