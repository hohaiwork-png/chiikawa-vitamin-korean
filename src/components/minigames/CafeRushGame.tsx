import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Flame, Play, RotateCcw, Volume2 } from 'lucide-react';
import { UNITS } from '../../data/curriculum';
import { useProgress } from '../../context/ProgressContext';
import { playSfx, speakKorean } from '../../services/audioService';
import { Mascot } from '../Mascot';

interface CafeRushGameProps {
  onExit: () => void;
}

interface RushOrder {
  vi: string;
  tokens: string[];
  bank: string[];
  customerName: string;
  customerMascot: 'chiikawa' | 'hachiware' | 'usagi';
}

function buildOrders(): RushOrder[] {
  const mascots: ('chiikawa' | 'hachiware' | 'usagi')[] = ['chiikawa', 'hachiware', 'usagi'];
  const names = ['Khách Hongdae', 'Khách Seongsu', 'Khách Gangnam', 'Sinh viên Seoul', 'Khách du lịch'];
  const pool = UNITS.filter((u) => u.builder && u.builder.tokens.length >= 2)
    .map((u, idx) => ({
      vi: u.builder.vi,
      tokens: u.builder.tokens,
      bank: [...u.builder.tokens, ...u.builder.distractors.slice(0, 2)].sort(() => Math.random() - 0.5),
      customerName: names[idx % names.length],
      customerMascot: mascots[idx % mascots.length],
    }))
    .sort(() => Math.random() - 0.5);
  return pool.slice(0, 6);
}

export const CafeRushGame: React.FC<CafeRushGameProps> = ({ onExit }) => {
  const { state, recordMinigameScore } = useProgress();
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [orders, setOrders] = useState<RushOrder[]>(() => buildOrders());
  const [orderIdx, setOrderIdx] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [served, setServed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(18);
  const [feedback, setFeedback] = useState<'ok' | 'wrong' | null>(null);

  const current = orders[orderIdx];
  const fullTarget = useMemo(() => (current ? current.tokens.join(' ') : ''), [current]);

  useEffect(() => {
    if (phase !== 'playing' || feedback) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          playSfx('wrong', state.soundOn);
          setCombo(0);
          if (orderIdx + 1 >= orders.length) {
            setPhase('done');
          } else {
            setOrderIdx((i) => i + 1);
            setPicked([]);
          }
          return 18;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, feedback, orderIdx, orders.length, state.soundOn]);

  useEffect(() => {
    if (phase === 'done') {
      const rewardCoins = Math.max(10, Math.round(score / 6));
      const rewardXp = Math.max(10, served * 6);
      recordMinigameScore('cafe-rush', score, rewardCoins, rewardXp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const startGame = () => {
    setOrders(buildOrders());
    setOrderIdx(0);
    setPicked([]);
    setScore(0);
    setCombo(0);
    setServed(0);
    setTimeLeft(18);
    setFeedback(null);
    setPhase('playing');
  };

  const handleTapToken = (tok: string) => {
    if (!current || feedback) return;
    speakKorean(tok, { rate: state.ttsRate });
    const next = [...picked, tok];
    setPicked(next);

    if (next.length === current.tokens.length) {
      const isRight = next.join(' ') === fullTarget;
      if (isRight) {
        playSfx('correct', state.soundOn);
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setServed((s) => s + 1);
        setScore((sc) => sc + 30 + timeLeft * 2 + nextCombo * 8);
        setFeedback('ok');
        speakKorean(fullTarget, { rate: state.ttsRate });
      } else {
        playSfx('wrong', state.soundOn);
        setCombo(0);
        setFeedback('wrong');
      }

      window.setTimeout(() => {
        setFeedback(null);
        setPicked([]);
        setTimeLeft(18);
        if (orderIdx + 1 >= orders.length) {
          setPhase('done');
        } else {
          setOrderIdx((i) => i + 1);
        }
      }, 900);
    }
  };

  return (
    <div className="chii-card p-5 space-y-4 animate-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="px-3 py-1.5 rounded-xl bg-[#FFF7E6] border border-[#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Quán
        </button>
        <div className="text-sm font-black text-[#564238]">🍜 Phục Vụ Quán Nhanh (Café Rush)</div>
      </div>

      {phase === 'ready' && (
        <div className="text-center py-6 space-y-4">
          <div className="flex justify-center">
            <Mascot who={state.cafeRpg.companion} mood="cheer" outfitId={state.cafeRpg.equippedOutfit} className="w-20 h-20" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-[#564238]">Giờ Cao Điểm Tại Seoul Café!</h2>
            <p className="text-xs sm:text-sm font-bold text-[#7D6654] max-w-md mx-auto">
              Chạm ghép nhanh các mảnh từ tiếng Hàn đúng thứ tự để phục vụ 6 đơn hàng trước khi khách hết kiên nhẫn!
            </p>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="btn-3d px-6 py-3 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] shadow-[0_4px_0_#564238] text-sm font-black text-[#564238] inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" /> Bắt đầu ca làm!
          </button>
        </div>
      )}

      {phase === 'playing' && current && (
        <div className="space-y-4">
          {/* HUD */}
          <div className="flex items-center justify-between gap-2 text-xs font-black">
            <span className="px-2.5 py-1 rounded-full bg-[#FFF2CC] text-[#6B4E16]">
              Đơn {orderIdx + 1}/{orders.length}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#FFE0EB] text-[#8E3B5A]">
              ⭐ {score} điểm
            </span>
            {combo > 1 && (
              <span className="px-2.5 py-1 rounded-full bg-[#D6F5E7] text-[#2F6F55] inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" /> Combo x{combo}
              </span>
            )}
            <span className={`px-2.5 py-1 rounded-full ${timeLeft <= 5 ? 'bg-rose-200 text-rose-800' : 'bg-[#DCF0FF] text-[#355C7D]'}`}>
              ⏱️ {timeLeft}s
            </span>
          </div>

          {/* Customer Patience Bar */}
          <div className="h-2.5 rounded-full bg-[#FFF2CC] overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${timeLeft <= 5 ? 'bg-rose-400' : 'bg-[#69C9A0]'}`}
              style={{ width: `${(timeLeft / 18) * 100}%` }}
            />
          </div>

          {/* Customer Order Card */}
          <div className="rounded-3xl bg-[#FFF7E6] border-2 border-[#564238] p-4 flex items-center gap-3.5">
            <Mascot
              who={current.customerMascot}
              mood={feedback === 'ok' ? 'cheer' : feedback === 'wrong' ? 'thinking' : 'happy'}
              className="w-14 h-14 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-black text-[#8C7360]">{current.customerName} gọi:</div>
              <div className="text-base sm:text-lg font-black text-[#564238]">“{current.vi}”</div>
            </div>
            <button
              type="button"
              onClick={() => speakKorean(fullTarget, { rate: 0.85 })}
              className="p-2.5 rounded-2xl bg-[#DCF0FF] text-[#355C7D] shrink-0"
              title="Nghe gợi ý tiếng Hàn"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {/* Tray (Picked Tokens) */}
          <div
            className={`min-h-[60px] rounded-2xl border-2 border-dashed p-3 flex items-center flex-wrap gap-2 transition ${
              feedback === 'ok'
                ? 'bg-[#D6F5E7] border-[#2F6F55]'
                : feedback === 'wrong'
                  ? 'bg-rose-100 border-rose-500'
                  : 'bg-[#FFFDFB] border-[#FFB8D0]'
            }`}
          >
            {picked.length === 0 ? (
              <span className="text-xs font-bold text-[#9A816E]">
                Chạm các mảnh từ bên dưới theo đúng thứ tự...
              </span>
            ) : (
              picked.map((tok, i) => (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => setPicked((prev) => prev.filter((_, idx) => idx !== i))}
                  className="px-3 py-1.5 rounded-xl bg-[#FFB8D0] border-2 border-[#564238] font-kr text-sm font-black text-[#564238]"
                >
                  {tok}
                </button>
              ))
            )}
          </div>

          {feedback === 'wrong' && (
            <div className="text-xs font-kr font-black text-rose-700 text-center">
              Đáp án chuẩn: {fullTarget}
            </div>
          )}

          {/* Word Bank */}
          <div className="flex flex-wrap justify-center gap-2">
            {current.bank.map((tok, idx) => {
              const usedCount = picked.filter((t) => t === tok).length;
              const beforeCount = current.bank.slice(0, idx).filter((t) => t === tok).length;
              const disabled = usedCount > beforeCount || Boolean(feedback);
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleTapToken(tok)}
                  className={`btn-3d px-4 py-2.5 rounded-2xl border-2 font-kr text-sm sm:text-base font-black transition ${
                    disabled
                      ? 'opacity-30 bg-[#FFF7E6] border-[#F4E1E6]'
                      : 'bg-white border-[#564238] shadow-[0_3px_0_#564238] text-[#564238] hover:bg-[#FFF2CC]'
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="text-center py-6 space-y-4 animate-fade">
          <div className="flex justify-center">
            <Mascot who={state.cafeRpg.companion} mood="proud" outfitId={state.cafeRpg.equippedOutfit} className="w-20 h-20" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-[#564238]">🎉 Xong ca phục vụ!</h2>
            <p className="text-sm font-bold text-[#6E5644]">
              Phục vụ chuẩn <strong>{served}/{orders.length}</strong> đơn • Tổng điểm: <strong>{score}</strong>
            </p>
            <p className="text-xs font-black text-[#2F6F55]">
              Kỷ lục cao nhất: {Math.max(score, state.cafeRpg.minigameBestScores?.['cafe-rush'] ?? 0)} điểm
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={startGame}
              className="btn-3d px-5 py-2.5 rounded-2xl bg-[#A8E6CF] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Chơi tiếp
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn-3d px-5 py-2.5 rounded-2xl bg-white border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238]"
            >
              Về Quán Cà Phê
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
