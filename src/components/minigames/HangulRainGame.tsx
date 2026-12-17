import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Heart, Play, RotateCcw } from 'lucide-react';
import { getAllCombinedVocab } from '../../data/curriculum';
import { useProgress } from '../../context/ProgressContext';
import { playSfx, speakKorean } from '../../services/audioService';
import { Mascot } from '../Mascot';

interface HangulRainGameProps {
  onExit: () => void;
}

interface FallingDrop {
  uid: string;
  ko: string;
  vi: string;
  hanjaVi?: string;
  lane: number; // 0..2
  y: number;    // 0..100
  isTarget: boolean;
}

export const HangulRainGame: React.FC<HangulRainGameProps> = ({ onExit }) => {
  const { state, recordMinigameScore } = useProgress();
  const vocabPool = useMemo(() => getAllCombinedVocab(), []);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [caught, setCaught] = useState(0);
  const [target, setTarget] = useState(() => vocabPool[0]);
  const [drops, setDrops] = useState<FallingDrop[]>([]);

  const spawnWave = (nextRoundNum: number) => {
    const picked = [...vocabPool].sort(() => Math.random() - 0.5).slice(0, 3);
    const chosenTarget = picked[Math.floor(Math.random() * picked.length)];
    setTarget(chosenTarget);
    setDrops(
      picked.map((w, idx) => ({
        uid: `${nextRoundNum}-${w.id}-${idx}`,
        ko: w.ko,
        vi: w.vi,
        hanjaVi: w.hanjaVi,
        lane: idx,
        y: -8 - idx * 8,
        isTarget: w.id === chosenTarget.id,
      })),
    );
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const speed = Math.min(3.4, 1.45 + caught * 0.12);
    const id = window.setInterval(() => {
      setDrops((prev) => {
        const next = prev.map((d) => ({ ...d, y: d.y + speed }));
        const targetFell = next.some((d) => d.isTarget && d.y >= 92);
        if (targetFell) {
          playSfx('wrong', state.soundOn);
          setLives((lv) => {
            if (lv <= 1) {
              setPhase('done');
              return 0;
            }
            return lv - 1;
          });
          // spawn fresh wave on next tick
          window.setTimeout(() => spawnWave(Date.now()), 30);
          return [];
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, caught, state.soundOn]);

  useEffect(() => {
    if (phase === 'done') {
      const rewardCoins = Math.max(8, Math.round(score / 7));
      const rewardXp = Math.max(10, caught * 4);
      recordMinigameScore('hangul-rain', score, rewardCoins, rewardXp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const startGame = () => {
    setLives(3);
    setScore(0);
    setCaught(0);
    setPhase('playing');
    spawnWave(1);
  };

  const handleCatch = (drop: FallingDrop) => {
    if (phase !== 'playing') return;
    if (drop.isTarget) {
      playSfx('correct', state.soundOn);
      speakKorean(drop.ko, { rate: state.ttsRate });
      const nextCaught = caught + 1;
      setCaught(nextCaught);
      setScore((s) => s + 25 + Math.max(0, Math.round((90 - drop.y) * 0.4)));
      if (nextCaught >= 12) {
        setPhase('done');
      } else {
        spawnWave(nextCaught + 1);
      }
    } else {
      playSfx('wrong', state.soundOn);
      setLives((lv) => {
        if (lv <= 1) {
          setPhase('done');
          return 0;
        }
        return lv - 1;
      });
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
        <div className="text-sm font-black text-[#564238]">🌧️ Hứng Mưa Hangul</div>
      </div>

      {phase === 'ready' && (
        <div className="text-center py-6 space-y-4">
          <div className="flex justify-center">
            <Mascot who="hachiware" mood="cheer" outfitId={state.cafeRpg.equippedOutfit} className="w-20 h-20" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-[#564238]">Hứng Nguyên Liệu Hangul Rơi!</h2>
            <p className="text-xs sm:text-sm font-bold text-[#7D6654] max-w-md mx-auto">
              Xem nghĩa tiếng Việt (và gợi ý Hán-Việt), chạm nhanh vào bong bóng tiếng Hàn tương ứng trước khi rơi xuống đất! Mục tiêu: 12 từ.
            </p>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="btn-3d px-6 py-3 rounded-2xl bg-[#A8DAFF] border-2 border-[#564238] shadow-[0_4px_0_#564238] text-sm font-black text-[#564238] inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" /> Bắt đầu hứng mưa!
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-black">
            <div className="flex items-center gap-1 text-rose-500">
              {[0, 1, 2].map((i) => (
                <Heart key={i} className={`w-4 h-4 ${i < lives ? 'fill-rose-500' : 'opacity-25'}`} />
              ))}
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#D6F5E7] text-[#2F6F55]">
              Hứng: {caught}/12
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#FFE0EB] text-[#8E3B5A]">
              ⭐ {score}
            </span>
          </div>

          {/* Target Banner */}
          <div className="rounded-2xl bg-[#FFF2CC] border-2 border-[#564238] p-3 text-center">
            <div className="text-[11px] font-black text-[#6B4E16] uppercase">Chạm từ có nghĩa:</div>
            <div className="text-lg sm:text-xl font-black text-[#564238]">{target.vi}</div>
            {target.hanjaVi && (
              <div className="text-xs font-black text-[#8E3B5A]">📜 Gợi ý Hán-Việt: {target.hanjaVi}</div>
            )}
          </div>

          {/* Falling Playfield */}
          <div className="relative h-72 sm:h-80 rounded-3xl bg-gradient-to-b from-[#DCF0FF] via-[#FFF9F2] to-[#FFE0EB] border-2 border-[#564238] overflow-hidden select-none">
            {drops.map((d) => (
              <button
                key={d.uid}
                type="button"
                onClick={() => handleCatch(d)}
                style={{
                  left: `${d.lane * 33.3 + 4}%`,
                  width: '26%',
                  top: `${Math.max(0, d.y)}%`,
                }}
                className="absolute px-2 py-2.5 rounded-2xl bg-white hover:bg-[#FFE0EB] border-2 border-[#564238] shadow-[0_3px_0_#564238] font-kr text-sm sm:text-base font-black text-[#564238] text-center transition-transform active:scale-95"
              >
                {d.ko}
              </button>
            ))}

            {/* Floor catcher indicator */}
            <div className="absolute bottom-0 inset-x-0 h-5 bg-[#FFB8D0]/60 border-t-2 border-dashed border-[#D95B87] flex items-center justify-center text-[10px] font-black text-[#8E3B5A]">
              🍓 Đừng để nguyên liệu rơi qua vạch này nhé!
            </div>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="text-center py-6 space-y-4 animate-fade">
          <div className="flex justify-center">
            <Mascot who="hachiware" mood={caught >= 12 ? 'cheer' : 'proud'} outfitId={state.cafeRpg.equippedOutfit} className="w-20 h-20" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-[#564238]">
              {caught >= 12 ? '🏆 Hứng trọn 12/12 nguyên liệu!' : '🌧️ Hết lượt rồi!'}
            </h2>
            <p className="text-sm font-bold text-[#6E5644]">
              Bạn đã hứng đúng <strong>{caught}</strong> từ • Tổng điểm: <strong>{score}</strong>
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={startGame}
              className="btn-3d px-5 py-2.5 rounded-2xl bg-[#A8DAFF] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Chơi lại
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
