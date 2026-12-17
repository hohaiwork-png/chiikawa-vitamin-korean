import React, { useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { GrammarDrillItem } from '../types/curriculum';
import { useProgress } from '../context/ProgressContext';
import { playSfx } from '../services/audioService';

interface GrammarWorkshopProps {
  drills: GrammarDrillItem[];
  title?: string;
}

export const GrammarWorkshop: React.FC<GrammarWorkshopProps> = ({
  drills,
  title = '🛠️ Xưởng Luyện Chia Đuôi & Tiểu Từ',
}) => {
  const { state, addXp, addMistake } = useProgress();
  const [catFilter, setCatFilter] = useState<'all' | 'conjugation' | 'particle' | 'comparison'>('all');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const filtered = useMemo(() => {
    if (catFilter === 'all') return drills;
    const sub = drills.filter((d) => d.category === catFilter);
    return sub.length > 0 ? sub : drills;
  }, [catFilter, drills]);

  const current = filtered[index];

  const resetSession = (nextCat?: typeof catFilter) => {
    if (nextCat) setCatFilter(nextCat);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setFinished(false);
  };

  if (!current) {
    return (
      <div className="chii-card p-6 text-center text-sm font-bold text-[#8C7360]">
        Chưa có bài luyện ngữ pháp cho bộ lọc này.
      </div>
    );
  }

  const handleChoose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const isCorrect = optIdx === current.ans;
    if (isCorrect) {
      playSfx('correct', state.soundOn);
      setCorrectCount((c) => c + 1);
      addXp(6);
    } else {
      playSfx('wrong', state.soundOn);
      addMistake({
        source: 'grammar',
        prompt: current.prompt,
        correctAnswer: current.options[current.ans],
        userAnswer: current.options[optIdx],
        explanation: current.explanation,
      });
    }
  };

  const handleNext = () => {
    if (index + 1 >= filtered.length) {
      setFinished(true);
      addXp(15, 'Hoàn thành Grammar Workshop!');
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  return (
    <div className="chii-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-black text-[#564238]">{title}</h3>
          <p className="text-xs font-bold text-[#8C7360]">
            Chạm chọn nhanh • Câu sai tự động lưu vào Sổ tay lỗi sai để ôn lại
          </p>
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          {[
            { id: 'all' as const, label: 'Tất cả' },
            { id: 'conjugation' as const, label: 'Chia đuôi' },
            { id: 'particle' as const, label: 'Tiểu từ' },
            { id: 'comparison' as const, label: 'Phân biệt' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => resetSession(c.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-black transition ${
                catFilter === c.id
                  ? 'bg-[#A8DAFF] text-[#564238] border border-[#564238]'
                  : 'bg-[#FFF7E6] text-[#6E5644] hover:bg-[#DCF0FF]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {finished ? (
        <div className="rounded-3xl bg-[#D6F5E7] border-2 border-[#564238] p-5 text-center space-y-3 animate-fade">
          <div className="text-3xl">🎉</div>
          <div className="text-base font-black text-[#2F6F55]">
            Hoàn thành Workshop: {correctCount}/{filtered.length} câu chuẩn xác!
          </div>
          <div className="text-xs font-bold text-[#466D5D]">
            Đã thưởng +15 XP & 🍓 Xu Dâu vào Quán Cà Phê Seoul của bạn~
          </div>
          <button
            type="button"
            onClick={() => resetSession()}
            className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Luyện lại vòng mới
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Progress */}
          <div className="flex items-center justify-between text-xs font-black text-[#8C7360]">
            <span>
              Câu {index + 1} / {filtered.length}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#FFE0EB] text-[#8E3B5A]">
              {current.category === 'conjugation'
                ? '⚙️ Chia đuôi'
                : current.category === 'particle'
                  ? '🧩 Tiểu từ'
                  : '⚡ Phân biệt cặp'}
            </span>
          </div>

          <div className="h-2 rounded-full bg-[#FFF2CC] overflow-hidden">
            <div
              className="h-full bg-[#FF9BB8] transition-all duration-300"
              style={{ width: `${((index + 1) / filtered.length) * 100}%` }}
            />
          </div>

          {/* Prompt */}
          <div className="rounded-2xl bg-[#FFFDFB] border-2 border-[#F4E1E6] p-4 space-y-2">
            <div className="font-kr text-base sm:text-lg font-black text-[#564238] leading-relaxed">
              {current.prompt}
            </div>
            <div className="text-xs font-bold text-[#8C7360] flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-[#D95B87] shrink-0" />
              <span>Gợi ý: {current.hintVi}</span>
            </div>
          </div>

          {/* 4 Tap Options */}
          <div className="grid grid-cols-2 gap-2.5">
            {current.options.map((opt, optIdx) => {
              const isPicked = selected === optIdx;
              const isAns = optIdx === current.ans;
              let cls =
                'bg-[#FFFDFB] border-[#F4E1E6] text-[#564238] hover:border-[#FFB8D0] hover:bg-[#FFF5F8]';
              if (selected !== null) {
                if (isAns) cls = 'bg-[#D6F5E7] border-[#2F6F55] text-[#2F6F55]';
                else if (isPicked) cls = 'bg-rose-100 border-rose-500 text-rose-700';
                else cls = 'bg-[#FFFDFB] border-[#F4E1E6] opacity-55 text-[#8C7360]';
              }
              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handleChoose(optIdx)}
                  className={`btn-3d p-3 rounded-2xl border-2 font-kr text-sm sm:text-base font-black text-left transition flex items-center justify-between gap-2 ${cls}`}
                >
                  <span>{opt}</span>
                  {selected !== null && isAns && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {selected !== null && isPicked && !isAns && <XCircle className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Feedback + Next */}
          {selected !== null && (
            <div className="rounded-2xl bg-[#FFF7E6] border-2 border-[#FFE08A] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade">
              <div className="text-xs font-bold text-[#564238] leading-relaxed">
                <Sparkles className="w-3.5 h-3.5 inline mr-1 text-[#D95B87]" />
                {current.explanation}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="btn-3d px-4 py-2 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] whitespace-nowrap shrink-0"
              >
                {index + 1 >= filtered.length ? 'Xem kết quả 🎉' : 'Câu tiếp theo →'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
