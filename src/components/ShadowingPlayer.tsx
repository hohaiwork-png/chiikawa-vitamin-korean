import React, { useEffect, useRef, useState } from 'react';
import { Headphones, Pause, Play, Repeat, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import type { TopicVocabItem } from '../types/curriculum';
import { speakKorean, stopKoreanAudio } from '../services/audioService';

interface ShadowingPlayerProps {
  items: TopicVocabItem[];
  topicTitle: string;
}

export const ShadowingPlayer: React.FC<ShadowingPlayerProps> = ({ items, topicTitle }) => {
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'word' | 'pause' | 'example'>('word');
  const [rate, setRate] = useState<number>(1.0);
  const [loop, setLoop] = useState(true);
  const [includeExample, setIncludeExample] = useState(true);
  const activeRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
    activeRef.current = false;
    clearTimer();
    stopKoreanAudio();
    return () => {
      activeRef.current = false;
      clearTimer();
      stopKoreanAudio();
    };
  }, [items]);

  const playStep = (idx: number) => {
    if (!activeRef.current || items.length === 0) return;
    const item = items[idx];
    if (!item) return;

    setIndex(idx);
    setPhase('word');

    speakKorean(item.ko, {
      rate,
      onEnd: () => {
        if (!activeRef.current) return;
        setPhase('pause');
        timerRef.current = window.setTimeout(() => {
          if (!activeRef.current) return;
          if (includeExample && item.example?.ko) {
            setPhase('example');
            speakKorean(item.example.ko, {
              rate,
              onEnd: () => {
                if (!activeRef.current) return;
                timerRef.current = window.setTimeout(() => {
                  if (!activeRef.current) return;
                  const next = idx + 1;
                  if (next < items.length) {
                    playStep(next);
                  } else if (loop) {
                    playStep(0);
                  } else {
                    activeRef.current = false;
                    setPlaying(false);
                  }
                }, 1000);
              },
            });
          } else {
            const next = idx + 1;
            if (next < items.length) {
              playStep(next);
            } else if (loop) {
              playStep(0);
            } else {
              activeRef.current = false;
              setPlaying(false);
            }
          }
        }, 1200);
      },
    });
  };

  const togglePlay = () => {
    if (playing) {
      activeRef.current = false;
      clearTimer();
      stopKoreanAudio();
      setPlaying(false);
    } else {
      activeRef.current = true;
      setPlaying(true);
      playStep(index);
    }
  };

  const jumpTo = (nextIdx: number) => {
    const safeIdx = (nextIdx + items.length) % Math.max(1, items.length);
    clearTimer();
    stopKoreanAudio();
    setIndex(safeIdx);
    if (playing) {
      activeRef.current = true;
      playStep(safeIdx);
    }
  };

  const current = items[index];
  if (!current) return null;

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#DCF0FF] via-[#FFF8F1] to-[#FFE0EB] border-2 border-[#564238] shadow-[0_4px_0_#564238] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-white border-2 border-[#564238] flex items-center justify-center">
            <Headphones className="w-4 h-4 text-[#D95B87]" />
          </span>
          <div>
            <div className="text-xs font-black text-[#564238]">
              🎧 Shadowing Playlist Rảnh Tay — {topicTitle}
            </div>
            <div className="text-[11px] font-bold text-[#6E5644]">
              Nghe từ → Nghỉ 1.2s để bạn nhại lại → Nghe câu ví dụ ({index + 1}/{items.length})
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRate((r) => (r === 1.0 ? 0.72 : 1.0))}
            className="px-2.5 py-1 rounded-xl bg-white border border-[#564238] text-[11px] font-black text-[#564238]"
          >
            {rate < 1 ? '🐢 0.72x' : '🔊 1.0x'}
          </button>
          <button
            type="button"
            onClick={() => setIncludeExample((v) => !v)}
            className={`px-2.5 py-1 rounded-xl border text-[11px] font-black ${
              includeExample
                ? 'bg-[#D6F5E7] border-[#2F6F55] text-[#2F6F55]'
                : 'bg-white border-[#F4E1E6] text-[#7D6654]'
            }`}
          >
            {includeExample ? '✓ Kèm câu ví dụ' : 'Chỉ đọc từ'}
          </button>
          <button
            type="button"
            onClick={() => setLoop((l) => !l)}
            className={`p-1.5 rounded-xl border ${
              loop
                ? 'bg-[#FFE0EB] border-[#564238] text-[#8E3B5A]'
                : 'bg-white border-[#F4E1E6] text-[#8C7360]'
            }`}
            title="Lặp lại danh sách"
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Active Track Display */}
      <div className="rounded-2xl bg-white/95 border border-[#F4E1E6] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-kr text-xl font-black text-[#564238]">{current.ko}</span>
            {current.hanjaVi && (
              <span className="px-2 py-0.5 rounded-full bg-[#FFF2CC] text-[10px] font-black text-[#6B4E16]">
                Hán-Việt: {current.hanjaVi}
              </span>
            )}
            <span className="text-xs font-extrabold text-[#D95B87]">{current.vi}</span>
          </div>
          <div className="text-xs font-kr font-bold text-[#6E5644]">
            {current.example.ko}{' '}
            <span className="font-sans font-medium text-[#8C7360]">— {current.example.vi}</span>
          </div>
          {playing && (
            <div className="text-[10px] font-black text-[#2F6F55]">
              {phase === 'word'
                ? '🔊 Đang đọc từ vựng...'
                : phase === 'pause'
                  ? '🗣️ Đến lượt bạn đọc nhại theo!'
                  : '💬 Đang đọc câu ví dụ...'}
            </div>
          )}
        </div>

        {/* Transport Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => jumpTo(index - 1)}
            className="p-2 rounded-xl bg-[#FFF7E6] hover:bg-[#FFE0EB] border border-[#564238] text-[#564238]"
            aria-label="Từ trước"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="btn-3d px-4 py-2 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1.5"
          >
            {playing ? (
              <>
                <Pause className="w-4 h-4" /> Tạm dừng
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> Phát Shadowing
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => jumpTo(index + 1)}
            className="p-2 rounded-xl bg-[#FFF7E6] hover:bg-[#FFE0EB] border border-[#564238] text-[#564238]"
            aria-label="Từ tiếp theo"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => speakKorean(current.ko, { rate })}
            className="p-2 rounded-xl bg-[#DCF0FF] hover:bg-[#C2E5FF] border border-[#355C7D] text-[#355C7D]"
            title="Nghe lại từ này"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
