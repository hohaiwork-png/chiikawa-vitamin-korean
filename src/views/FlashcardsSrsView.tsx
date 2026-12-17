import React, { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, RotateCcw, Shuffle, Volume2 } from 'lucide-react';
import { getAllVocab } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { previewIntervalLabel, type SrsRating } from '../engines/srsScheduler';
import { naverDictUrl } from '../engines/pronunciationEngine';
import { speakKorean } from '../services/audioService';
import { PronunciationBadge } from '../components/PronunciationBadge';
import { Mascot } from '../components/Mascot';

type DeckFilter = 'due' | 'all' | '1' | '2' | 'mistakes';

export const FlashcardsSrsView: React.FC = () => {
  const { state, reviewSrsCard, resolveMistake } = useProgress();
  const [filter, setFilter] = useState<DeckFilter>('due');
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [cardCursor, setCardCursor] = useState(0);

  const allVocab = useMemo(() => getAllVocab(), []);

  const deck = useMemo(() => {
    const now = Date.now();
    let list = allVocab;
    if (filter === '1') list = list.filter((w) => w.book === 1);
    else if (filter === '2') list = list.filter((w) => w.book === 2);
    else if (filter === 'due') {
      list = list.filter((w) => {
        const s = state.srsCards[w.id];
        return !s || s.dueAt <= now;
      });
      // Prioritize cards that have been reviewed before and are now due over unseen cards
      list = [...list].sort((a, b) => {
        const sa = state.srsCards[a.id];
        const sb = state.srsCards[b.id];
        if (sa && !sb) return -1;
        if (!sa && sb) return 1;
        return (sa?.dueAt ?? 0) - (sb?.dueAt ?? 0);
      });
    }

    if (shuffleSeed > 0) {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = (i * 31 + shuffleSeed * 17) % (i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
    return list;
  }, [allVocab, filter, shuffleSeed, state.srsCards]);

  const activeCard = deck[cardCursor % Math.max(1, deck.length)];
  const unresolvedMistakes = useMemo(
    () => state.mistakeBank.filter((m) => !m.resolved),
    [state.mistakeBank],
  );

  const handleRate = (rating: SrsRating) => {
    if (!activeCard) return;
    reviewSrsCard(activeCard.id, rating);
    setFlipped(false);
    if (filter !== 'due') {
      setCardCursor((c) => (c + 1) % Math.max(1, deck.length));
    } else {
      setCardCursor(0);
    }
  };

  return (
    <div className="animate-fade max-w-3xl mx-auto space-y-5 pb-20 lg:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#564238]">🃏 Thẻ từ SRS &amp; Sổ lỗi sai</h1>
          <p className="text-xs sm:text-sm text-[#7D6654]">
            Thuật toán ôn tập ngắt quãng SM-2/FSRS 4 mức — tự động nhắc đúng lúc bạn sắp quên.
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'due', label: '⏰ Đến hạn hôm nay' },
              { id: 'mistakes', label: `📝 Sổ lỗi sai (${unresolvedMistakes.length})` },
              { id: '1', label: 'Quyển 1' },
              { id: '2', label: 'Quyển 2' },
              { id: 'all', label: 'Tất cả (175)' },
            ] as { id: DeckFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id);
                setCardCursor(0);
                setFlipped(false);
              }}
              className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black transition ${
                filter === tab.id
                  ? 'bg-[#FFB8D0] text-[#564238] border-[#564238] shadow-[0_2px_0_#564238]'
                  : 'bg-white border-[#F4E1E6] text-[#6E5644] hover:bg-[#FFF5F8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filter === 'mistakes' ? (
        <div className="space-y-3">
          {unresolvedMistakes.length === 0 ? (
            <div className="chii-card p-10 text-center space-y-3">
              <div className="flex justify-center">
                <Mascot who="hachiware" className="w-16 h-16" />
              </div>
              <h2 className="text-xl font-black text-[#564238]">Sổ lỗi sai đang trống tinh tươm!</h2>
              <p className="text-xs sm:text-sm text-[#7D6654]">
                Mỗi khi bạn trả lời nhầm trong Quiz Duolingo hoặc TOPIK I, câu đó sẽ tự động lưu tại đây để ôn lại.
              </p>
            </div>
          ) : (
            unresolvedMistakes.map((m) => (
              <div key={m.id} className="chii-card p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFE0EB] text-[#8E3B5A] text-[11px] font-black uppercase">
                    {m.source === 'topik' ? 'TOPIK I' : 'Luyện tập'}
                  </span>
                  <button
                    type="button"
                    onClick={() => resolveMistake(m.id)}
                    className="btn-3d px-3 py-1.5 rounded-xl bg-[#A8E6CF] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_2px_0_#564238] inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã nhớ kỹ (+5 XP)
                  </button>
                </div>
                <div className="font-kr font-bold text-sm sm:text-base text-[#564238] whitespace-pre-line">
                  {m.prompt}
                </div>
                <div className="p-3 rounded-xl bg-[#D6F5E7]/60 border border-[#A8E6CF] text-xs space-y-1">
                  <div className="font-kr font-black text-[#2F6F55]">
                    ✓ Đáp án đúng: {m.correctAnswer}
                  </div>
                  <div className="text-[#564238]">{m.explanation}</div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : !activeCard ? (
        <div className="chii-card p-10 text-center space-y-4">
          <div className="flex justify-center">
            <Mascot who="usagi" className="w-16 h-16 float-slow" />
          </div>
          <h2 className="text-xl font-black text-[#564238]">
            🎉 Yaha~! Bạn đã ôn xong tất cả thẻ đến hạn hôm nay!
          </h2>
          <p className="text-sm text-[#7D6654]">
            Đã thuộc {state.masteredWords.length}/{allVocab.length} từ vựng. Quay lại vào ngày mai để giữ trí nhớ siêu bền nhé!
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="btn-3d px-5 py-2.5 rounded-2xl bg-[#A8E6CF] border-2 border-[#564238] text-[#564238] text-sm font-black shadow-[0_3px_0_#564238]"
          >
            Xem lại toàn bộ 175 thẻ
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#8C7360]">
            <span>
              Thẻ {(cardCursor % deck.length) + 1}/{deck.length} • Đã thuộc {state.masteredWords.length}/
              {allVocab.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF2CC] text-[#6B4E16]">
                {activeCard.unitCode} • {activeCard.cat}
              </span>
              <button
                type="button"
                onClick={() => {
                  setShuffleSeed((s) => s + 1);
                  setCardCursor(0);
                  setFlipped(false);
                }}
                className="px-2.5 py-1 rounded-xl bg-white border border-[#F4E1E6] hover:bg-[#FFF5F8] text-[#564238] inline-flex items-center gap-1"
              >
                <Shuffle className="w-3.5 h-3.5" /> Trộn
              </button>
            </div>
          </div>

          {/* 3D Flip Card */}
          <div
            onClick={() => setFlipped((f) => !f)}
            className="flip-scene h-72 sm:h-80 cursor-pointer select-none"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
          >
            <div className={`flip-card relative w-full h-full ${flipped ? 'is-flipped' : ''}`}>
              {/* Front */}
              <div className="flip-face absolute inset-0 bg-white rounded-3xl border-2 border-[#564238] shadow-[0_5px_0_#564238] p-6 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-black text-[#A68B76] uppercase mb-2">
                  Chạm để lật xem nghĩa
                </span>
                <div className="font-kr font-black text-4xl sm:text-5xl text-[#564238]">
                  {activeCard.ko}
                </div>
                <div className="mt-2">
                  <PronunciationBadge text={activeCard.ko} />
                </div>
                <div
                  className="mt-5 flex items-center justify-center gap-2 flex-wrap"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => speakKorean(activeCard.ko, { rate: state.ttsRate })}
                    className="px-4 py-2 rounded-xl bg-[#DCF0FF] hover:bg-[#C2E5FF] text-[#355C7D] text-xs font-black inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4" /> Nghe chuẩn
                  </button>
                  <button
                    type="button"
                    onClick={() => speakKorean(activeCard.ko, { rate: 0.7 })}
                    className="px-3 py-2 rounded-xl bg-[#EAE2FF] hover:bg-[#DDD2FF] text-[#5B4485] text-xs font-black"
                  >
                    🐢 0.7x
                  </button>
                  <a
                    href={naverDictUrl(activeCard.ko)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-[#D6F5E7] hover:bg-[#BCECD7] text-[#2F6F55] text-xs font-black inline-flex items-center gap-1"
                  >
                    Naver <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Back */}
              <div className="flip-face flip-back absolute inset-0 bg-gradient-to-br from-[#FFE0EB] to-[#FFF2CC] rounded-3xl border-2 border-[#564238] shadow-[0_5px_0_#564238] p-6 flex flex-col items-center justify-center text-center">
                <div className="text-2xl sm:text-3xl font-black text-[#564238]">
                  {activeCard.vi}
                </div>
                <div className="font-kr text-xl text-[#8E3B5A] mt-3 font-black">
                  {activeCard.ko}
                </div>
                <div className="text-xs font-bold text-[#6E5644] mt-1">{activeCard.pron}</div>
                <p className="text-[11px] font-bold text-[#7D6654] mt-5">
                  Đánh giá mức độ nhớ bên dưới để SRS xếp lịch ôn chuẩn nhất!
                </p>
              </div>
            </div>
          </div>

          {/* 4-Button SRS Rating Bar */}
          {!flipped ? (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="btn-3d w-full py-3.5 rounded-2xl bg-[#FFE08A] hover:bg-[#FFD76B] border-2 border-[#564238] text-[#564238] font-black text-sm shadow-[0_4px_0_#564238] inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Lật thẻ xem đáp án
            </button>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { rating: 1, label: 'Quên', bg: 'bg-rose-100 hover:bg-rose-200', sub: 'text-rose-700' },
                  { rating: 2, label: 'Khó', bg: 'bg-[#FFE5D4] hover:bg-[#FFD6BD]', sub: 'text-[#8C4A20]' },
                  { rating: 3, label: 'Tốt', bg: 'bg-[#DCF0FF] hover:bg-[#C2E5FF]', sub: 'text-[#355C7D]' },
                  { rating: 4, label: 'Dễ', bg: 'bg-[#A8E6CF] hover:bg-[#91DEC1]', sub: 'text-[#2F6F55]' },
                ] as { rating: SrsRating; label: string; bg: string; sub: string }[]
              ).map((btn) => {
                const nextLabel = previewIntervalLabel(
                  state.srsCards[activeCard.id],
                  activeCard.id,
                  btn.rating,
                );
                return (
                  <button
                    key={btn.rating}
                    type="button"
                    onClick={() => handleRate(btn.rating)}
                    className={`btn-3d py-3 px-2 rounded-2xl border-2 border-[#564238] shadow-[0_3px_0_#564238] flex flex-col items-center ${btn.bg}`}
                  >
                    <span className="font-black text-sm text-[#564238]">{btn.label}</span>
                    <span className={`text-[11px] font-extrabold ${btn.sub}`}>{nextLabel}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
