import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  Play,
  Sparkles,
  Undo2,
  Volume2,
} from 'lucide-react';
import type { Unit } from '../types/curriculum';
import {
  getSyllableStrokes,
  gradeSyllableHandwriting,
  type GuideStroke,
  type HandwritingGrade,
  type Point2D,
  type UserStroke,
} from '../engines/hangulStrokeEngine';
import { useProgress } from '../context/ProgressContext';
import { speakKorean } from '../services/audioService';
import { Mascot } from './Mascot';
import { PronunciationBadge } from './PronunciationBadge';
import { UNITS } from '../data/curriculum';

interface SmartHangulCanvasProps {
  unit: Unit;
  isStandalone?: boolean;
  initialSentenceMode?: boolean;
  onChangeUnit?: (unitId: string) => void;
}

const PEN_COLORS = ['#564238', '#D95B87', '#0284C7', '#059669'];
const PEN_SIZES = [
  { size: 4, label: 'Mảnh' },
  { size: 7, label: 'Vừa' },
  { size: 11, label: 'Đậm' },
];

const ROLE_COLORS: Record<GuideStroke['role'], string> = {
  cho: '#DF6491',
  jung: '#3B95D6',
  jong: '#38A17A',
};

export const SmartHangulCanvas: React.FC<SmartHangulCanvasProps> = ({
  unit,
  isStandalone = false,
  initialSentenceMode = false,
  onChangeUnit,
}) => {
  const { state, recordCanvasWord, showToast } = useProgress();
  const [wordIdx, setWordIdx] = useState<number>(initialSentenceMode ? -1 : 0);
  const [canvasMode, setCanvasMode] = useState<'syllable' | 'sentence'>(
    initialSentenceMode ? 'sentence' : 'syllable',
  );
  const [selectedSylIdx, setSelectedSylIdx] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [showStrokeNums, setShowStrokeNums] = useState(true);
  const [penColor, setPenColor] = useState('#564238');
  const [penSize, setPenSize] = useState(7);
  const [strokes, setStrokes] = useState<UserStroke[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [grade, setGrade] = useState<HandwritingGrade | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const activeStrokeRef = useRef<UserStroke | null>(null);
  const strokesRef = useRef<UserStroke[]>([]);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    setWordIdx(initialSentenceMode ? -1 : 0);
    setCanvasMode(initialSentenceMode ? 'sentence' : 'syllable');
    setSelectedSylIdx(0);
    setStrokes([]);
    strokesRef.current = [];
    setGrade(null);
  }, [unit.id, initialSentenceMode]);

  const isSentenceItem = wordIdx === -1;
  const safeWordIdx = isSentenceItem ? 0 : Math.min(wordIdx, unit.vocab.length - 1);
  const activeText = isSentenceItem ? unit.output.targetKo : unit.vocab[safeWordIdx].ko;
  const activeVi = isSentenceItem ? unit.output.taskVi : unit.vocab[safeWordIdx].vi;
  const wordKey = isSentenceItem ? `${unit.id}-sent` : `${unit.id}-v${safeWordIdx}`;
  const isWritten = state.writtenWords.includes(wordKey);
  const bestScore = state.canvasBestScores[wordKey];

  const hangulSyllables = useMemo(
    () => Array.from(activeText).filter((ch) => /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(ch)),
    [activeText],
  );
  const activeSyllable = hangulSyllables[Math.min(selectedSylIdx, Math.max(0, hangulSyllables.length - 1))] || '한';
  const guideStrokes = useMemo(() => getSyllableStrokes(activeSyllable), [activeSyllable]);

  const stopAnimation = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setIsAnimating(false);
  }, []);

  const drawScene = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      currentStrokes: UserStroke[],
      animState?: { strokeIdx: number; progress: number },
    ) => {
      ctx.clearRect(0, 0, w, h);

      // Background Won-go-ji (원고지) guidelines
      ctx.save();
      ctx.strokeStyle = '#F7C6D9';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.stroke();

      if (canvasMode === 'syllable') {
        const boxSize = Math.min(w, h) * 0.84;
        const bx = (w - boxSize) / 2;
        const by = (h - boxSize) / 2;
        ctx.setLineDash([]);
        ctx.strokeStyle = '#F4D4E0';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxSize, boxSize);

        // Faint watermark Hangul font
        if (showGuide) {
          ctx.font = `700 ${Math.floor(boxSize * 0.74)}px 'Noto Sans KR', sans-serif`;
          ctx.fillStyle = 'rgba(180, 145, 125, 0.14)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(activeSyllable, w / 2, h / 2 + boxSize * 0.03);

          // Vector stroke guides
          guideStrokes.forEach((gs, idx) => {
            if (gs.points.length < 2) return;
            const color = ROLE_COLORS[gs.role];
            const isPastOrCurr = !animState || idx <= animState.strokeIdx;
            ctx.save();
            ctx.strokeStyle = animState && idx === animState.strokeIdx ? color : `${color}55`;
            ctx.lineWidth = animState && idx === animState.strokeIdx ? 8 : 5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            if (!animState) ctx.setLineDash([7, 7]);
            ctx.beginPath();

            const mapped = gs.points.map((p) => ({
              x: bx + p.x * boxSize,
              y: by + p.y * boxSize,
            }));

            if (animState && idx === animState.strokeIdx) {
              drawPartialPolyline(ctx, mapped, animState.progress);
            } else if (isPastOrCurr) {
              ctx.moveTo(mapped[0].x, mapped[0].y);
              for (let k = 1; k < mapped.length; k++) ctx.lineTo(mapped[k].x, mapped[k].y);
            }
            ctx.stroke();

            // Numbered start dot
            if (showStrokeNums && isPastOrCurr) {
              const p0 = mapped[0];
              ctx.setLineDash([]);
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.arc(p0.x, p0.y, 9, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#FFFFFF';
              ctx.font = '800 10px Inter, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(String(gs.order), p0.x, p0.y + 0.5);
            }
            ctx.restore();
          });
        }
      } else if (showGuide && activeText) {
        const clean = activeText.split('/')[0].trim();
        const fontSize = Math.min(h * 0.48, (w * 0.86) / Math.max(2, clean.length * 0.94));
        ctx.font = `700 ${Math.floor(fontSize)}px 'Noto Sans KR', sans-serif`;
        ctx.fillStyle = 'rgba(180, 145, 125, 0.22)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(clean, w / 2, h / 2 + 4);
      }
      ctx.restore();

      // User ink strokes
      currentStrokes.forEach((stroke) => {
        if (stroke.points.length < 2) return;
        ctx.save();
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
        ctx.restore();
      });
    },
    [activeSyllable, activeText, canvasMode, guideStrokes, showGuide, showStrokeNums],
  );

  const redraw = useCallback(
    (animState?: { strokeIdx: number; progress: number }) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.max(280, Math.floor(rect.width * dpr));
      const targetH = Math.max(240, Math.floor(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene(ctx, rect.width, rect.height, strokesRef.current, animState);
    },
    [drawScene],
  );

  useEffect(() => {
    strokesRef.current = strokes;
    redraw();
  }, [strokes, redraw]);

  useEffect(() => {
    const onResize = () => redraw();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      stopAnimation();
    };
  }, [redraw, stopAnimation]);

  const playStrokeAnimation = () => {
    if (canvasMode !== 'syllable' || guideStrokes.length === 0) return;
    stopAnimation();
    setShowGuide(true);
    setIsAnimating(true);

    const msPerStroke = 580;
    const totalMs = guideStrokes.length * msPerStroke;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= totalMs) {
        setIsAnimating(false);
        redraw();
        return;
      }
      const strokeIdx = Math.min(guideStrokes.length - 1, Math.floor(elapsed / msPerStroke));
      const progress = (elapsed % msPerStroke) / msPerStroke;
      redraw({ strokeIdx, progress });
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
  };

  const getPointerPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point2D => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    stopAnimation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPointerPoint(e);
    const stroke: UserStroke = { color: penColor, size: penSize, points: [pt] };
    activeStrokeRef.current = stroke;
    strokesRef.current = [...strokesRef.current, stroke];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    e.preventDefault();
    const pt = getPointerPoint(e);
    const prev = activeStrokeRef.current.points[activeStrokeRef.current.points.length - 1];
    activeStrokeRef.current.points.push(pt);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.strokeStyle = activeStrokeRef.current.color;
      ctx.lineWidth = activeStrokeRef.current.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    }
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    activeStrokeRef.current = null;
    setStrokes([...strokesRef.current]);
  };

  const clearBoard = () => {
    stopAnimation();
    strokesRef.current = [];
    setStrokes([]);
    setGrade(null);
  };

  const undoStroke = () => {
    stopAnimation();
    const next = strokesRef.current.slice(0, -1);
    strokesRef.current = next;
    setStrokes(next);
    setGrade(null);
  };

  const handleGradeSyllable = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const boxSize = Math.min(rect.width, rect.height) * 0.84;
    const bx = (rect.width - boxSize) / 2;
    const by = (rect.height - boxSize) / 2;

    const normalized: Point2D[][] = strokesRef.current.map((s) =>
      s.points.map((p) => ({
        x: Math.max(0, Math.min(1, (p.x - bx) / boxSize)),
        y: Math.max(0, Math.min(1, (p.y - by) / boxSize)),
      })),
    );

    const result = gradeSyllableHandwriting(normalized, activeSyllable);
    setGrade(result);
    if (result.score >= 58) {
      recordCanvasWord(wordKey, result.score);
    }
  };

  const handleMarkWritten = () => {
    recordCanvasWord(wordKey, grade?.score);
    showToast(`✍️ Đã lưu bài tập viết "${activeText}"!`);
    clearBoard();
    if (!isSentenceItem) {
      setWordIdx((prev) => (prev + 1) % unit.vocab.length);
      setSelectedSylIdx(0);
    }
  };

  return (
    <div className="chii-card p-4 sm:p-6 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Mascot who="chiikawa" className="w-11 h-11" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF2CC] text-[#6B4E16] text-xs font-black">
                ✍️ Smart Hangul Canvas v2
              </span>
              {isWritten && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#D6F5E7] text-[#2F6F55] text-xs font-black">
                  ✓ Đã luyện{bestScore ? ` • Cao nhất ${bestScore}đ` : ''}
                </span>
              )}
            </div>
            <h3 className="font-black text-[#564238] text-base sm:text-lg">
              Thứ tự nét chuẩn &amp; Chấm điểm nét viết tức thì (60fps Offline)
            </h3>
          </div>
        </div>

        {isStandalone && onChangeUnit && (
          <select
            value={unit.id}
            onChange={(e) => onChangeUnit(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FFFBF7] border-2 border-[#F4E1E6] text-xs font-extrabold text-[#564238] max-w-xs"
            aria-label="Chọn bài học để tập viết"
          >
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                Q{u.book} Bài {u.code}: {u.koTitle}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Word & Sentence Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            setWordIdx(-1);
            setSelectedSylIdx(0);
            setCanvasMode('sentence');
            clearBoard();
          }}
          className={`px-3.5 py-2 rounded-xl border-2 text-xs font-black whitespace-nowrap transition ${
            isSentenceItem
              ? 'border-[#564238] bg-[#FFB8D0] text-[#564238]'
              : 'border-[#FFE0EB] bg-[#FFF5F8] text-[#8E3B5A] hover:bg-[#FFE0EB]'
          }`}
        >
          ⭐ Viết Câu Output
        </button>
        {unit.vocab.map((w, i) => {
          const done = state.writtenWords.includes(`${unit.id}-v${i}`);
          const active = !isSentenceItem && i === safeWordIdx;
          return (
            <button
              key={`${unit.id}-v${i}`}
              type="button"
              onClick={() => {
                setWordIdx(i);
                setSelectedSylIdx(0);
                setCanvasMode('syllable');
                clearBoard();
              }}
              className={`px-3.5 py-2 rounded-xl border-2 font-kr text-sm font-extrabold whitespace-nowrap transition flex items-center gap-1.5 ${
                active
                  ? 'border-[#564238] bg-[#FFE08A] text-[#564238]'
                  : done
                    ? 'border-[#A8E6CF] bg-[#D6F5E7] text-[#2F6F55]'
                    : 'border-[#F4E1E6] bg-white text-[#564238] hover:border-[#FFE08A]'
              }`}
            >
              <span>{w.ko}</span>
              {done && <span className="text-[#2F6F55] text-xs">✓</span>}
            </button>
          );
        })}
      </div>

      {/* Active Target Info + Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FFF9EC] border-2 border-[#FFE8B3]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => speakKorean(activeText, { rate: state.ttsRate })}
            className="btn-3d w-11 h-11 rounded-2xl bg-[#A8DAFF] hover:bg-[#8ECDFF] text-[#564238] border-2 border-[#564238] shadow-[0_3px_0_#564238] flex items-center justify-center shrink-0"
            title="Nghe phát âm"
          >
            <Volume2 className="w-5 h-5" />
          </button>
          <div>
            <div className="font-kr font-black text-xl sm:text-2xl text-[#564238]">
              {showGuide ? activeText : '🙈 (Đang ẩn chữ để tự nhớ)'}
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#8E3B5A]">{activeVi}</div>
            {showGuide && <PronunciationBadge text={activeText} compact />}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-white border-2 border-[#F4E1E6]">
            <button
              type="button"
              onClick={() => {
                setCanvasMode('syllable');
                clearBoard();
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition ${
                canvasMode === 'syllable' ? 'bg-[#FFE0EB] text-[#8E3B5A]' : 'text-[#7D6654]'
              }`}
            >
              Ô từng chữ (Chấm nét)
            </button>
            <button
              type="button"
              onClick={() => {
                setCanvasMode('sentence');
                clearBoard();
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition ${
                canvasMode === 'sentence' ? 'bg-[#DCF0FF] text-[#355C7D]' : 'text-[#7D6654]'
              }`}
            >
              Viết cả từ/câu
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black inline-flex items-center gap-1 transition ${
              showGuide
                ? 'border-[#CBB8FF] bg-[#EAE2FF] text-[#5B4485]'
                : 'border-[#564238] bg-[#FFE08A] text-[#564238]'
            }`}
          >
            {showGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {showGuide ? 'Hiện mẫu' : 'Tự nhớ viết'}
          </button>
        </div>
      </div>

      {/* Syllable Picker + Stroke Legend (in Syllable Mode) */}
      {canvasMode === 'syllable' && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-extrabold text-[#7D6654]">Chọn âm tiết:</span>
            {hangulSyllables.map((ch, idx) => (
              <button
                key={`${ch}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedSylIdx(idx);
                  clearBoard();
                }}
                className={`w-10 h-10 rounded-xl border-2 font-kr font-black text-lg transition ${
                  idx === selectedSylIdx
                    ? 'border-[#564238] bg-[#FFB8D0] text-[#564238] shadow-[0_2px_0_#564238]'
                    : 'border-[#F4E1E6] bg-white text-[#564238] hover:bg-[#FFF5F8]'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-[#7D6654] flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DF6491]" /> Phụ âm đầu
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3B95D6]" /> Nguyên âm
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38A17A]" /> Patchim
              </span>
            </span>
            <button
              type="button"
              onClick={playStrokeAnimation}
              disabled={isAnimating}
              className="btn-3d px-3 py-1.5 rounded-xl bg-[#EAE2FF] hover:bg-[#DDD2FF] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_2px_0_#564238] inline-flex items-center gap-1 disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {isAnimating ? 'Đang chạy nét...' : `Xem thứ tự nét (${guideStrokes.length} nét)`}
            </button>
            <button
              type="button"
              onClick={() => setShowStrokeNums((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#F4E1E6] text-[11px] font-bold text-[#6E5644]"
            >
              {showStrokeNums ? 'Ẩn số nét' : 'Hiện số nét'}
            </button>
          </div>
        </div>
      )}

      {/* Interactive Canvas Board */}
      <div className="relative rounded-3xl border-2 border-dashed border-[#F2A6C0] bg-[#FFFDF9] overflow-hidden shadow-inner">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`writing-canvas w-full block ${canvasMode === 'syllable' ? 'h-72 sm:h-80' : 'h-60 sm:h-72'}`}
        />
        <div className="absolute top-2.5 left-3 pointer-events-none text-[11px] font-bold text-[#A68B76]">
          Vẽ bằng chuột, ngón tay hoặc Apple Pencil • Số nét đã vẽ: {strokes.length}
        </div>
      </div>

      {/* Instant Offline Grading Result */}
      {grade && canvasMode === 'syllable' && (
        <div
          className={`p-4 rounded-2xl border-2 animate-fade space-y-2 ${
            grade.stars === 3
              ? 'bg-[#D6F5E7] border-[#66BC99]'
              : grade.stars === 2
                ? 'bg-[#FFF2CC] border-[#FFE08A]'
                : 'bg-[#FFE0EB] border-[#FFB8D0]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-sm text-[#564238]">{grade.feedbackVi}</div>
            <div className="flex items-center gap-2 text-xs font-black">
              <span>{'⭐'.repeat(grade.stars)}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/80 text-[#564238]">
                {grade.score}/100 điểm
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] font-bold text-[#6E5644]">
            <span>Khớp hình: {grade.coverageScore}%</span>
            <span>Số nét: {grade.strokeCountScore}%</span>
            <span>Hướng nét: {grade.directionScore}%</span>
          </div>
          {grade.tips.length > 0 && (
            <ul className="text-xs text-[#6E5644] list-disc pl-4 space-y-0.5">
              {grade.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[#8C7360]">Mực:</span>
          {PEN_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setPenColor(c)}
              aria-label={`Màu mực ${c}`}
              className={`w-7 h-7 rounded-full border-2 transition ${
                penColor === c ? 'scale-110 border-[#564238] ring-2 ring-[#FFB8D0]' : 'border-white shadow-xs'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <span className="text-xs font-bold text-[#8C7360] ml-2">Nét:</span>
          {PEN_SIZES.map((sz) => (
            <button
              key={sz.size}
              type="button"
              onClick={() => setPenSize(sz.size)}
              className={`px-2.5 py-1 rounded-lg text-xs font-black border-2 transition ${
                penSize === sz.size
                  ? 'bg-[#564238] text-white border-[#564238]'
                  : 'bg-white text-[#564238] border-[#F4E1E6]'
              }`}
            >
              {sz.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={undoStroke}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#564238] text-xs font-black inline-flex items-center gap-1"
          >
            <Undo2 className="w-3.5 h-3.5" /> Hoàn tác
          </button>
          <button
            type="button"
            onClick={clearBoard}
            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-black inline-flex items-center gap-1"
          >
            <Eraser className="w-3.5 h-3.5" /> Xóa bảng
          </button>
          {canvasMode === 'syllable' && (
            <button
              type="button"
              onClick={handleGradeSyllable}
              className="btn-3d px-4 py-2 rounded-xl bg-[#FFB8D0] hover:bg-[#FFA3C2] text-[#564238] text-xs font-black border-2 border-[#564238] shadow-[0_3px_0_#564238] inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Chấm điểm nét viết
            </button>
          )}
          <button
            type="button"
            onClick={handleMarkWritten}
            className="btn-3d px-4 py-2 rounded-xl bg-[#A8E6CF] hover:bg-[#91DEC1] text-[#564238] text-xs font-black border-2 border-[#564238] shadow-[0_3px_0_#564238] inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Viết xong (+8 XP)
          </button>
        </div>
      </div>
    </div>
  );
};

function drawPartialPolyline(ctx: CanvasRenderingContext2D, pts: Point2D[], progress: number) {
  if (pts.length < 2) return;
  let total = 0;
  const segLens: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    segLens.push(len);
    total += len;
  }
  const targetLen = total * Math.max(0, Math.min(1, progress));
  let acc = 0;
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const len = segLens[i - 1];
    if (acc + len <= targetLen) {
      ctx.lineTo(pts[i].x, pts[i].y);
      acc += len;
    } else {
      const rem = len > 0 ? (targetLen - acc) / len : 0;
      ctx.lineTo(
        pts[i - 1].x + (pts[i].x - pts[i - 1].x) * rem,
        pts[i - 1].y + (pts[i].y - pts[i - 1].y) * rem,
      );
      break;
    }
  }
}
