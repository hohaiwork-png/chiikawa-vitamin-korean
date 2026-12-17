import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { getAllCombinedVocab } from '../../data/curriculum';
import { useProgress } from '../../context/ProgressContext';
import { playSfx, speakKorean } from '../../services/audioService';
import { Mascot } from '../Mascot';

interface MemoryFlipGameProps {
  onExit: () => void;
}

interface FlipTile {
  uid: string;
  pairId: string;
  side: 'ko' | 'vi';
  label: string;
  sub?: string;
  koSpeak: string;
}

function createBoard(vocabPool: ReturnType<typeof getAllCombinedVocab>): FlipTile[] {
  const chosen = [...vocabPool].sort(() => Math.random() - 0.5).slice(0, 6);
  const tiles: FlipTile[] = [];
  for (const w of chosen) {
    tiles.push({
      uid: `${w.id}-ko`,
      pairId: w.id,
      side: 'ko',
      label: w.ko,
      koSpeak: w.ko,
    });
    tiles.push({
      uid: `${w.id}-vi`,
      pairId: w.id,
      side: 'vi',
      label: w.vi,
      sub: w.hanjaVi ? `Hán-Việt: ${w.hanjaVi}` : undefined,
      koSpeak: w.ko,
    });
  }
  return tiles.sort(() => Math.random() - 0.5);
}

export const MemoryFlipGame: React.FC<MemoryFlipGameProps> = ({ onExit }) => {
  const { state, recordMinigameScore } = useProgress();
  const vocabPool = useMemo(() => getAllCombinedVocab(), []);
  const [tiles, setTiles] = useState<FlipTile[]>(() => createBoard(vocabPool));
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);

  const resetGame = () => {
    setTiles(createBoard(vocabPool));
    setOpenIds([]);
    setMatchedPairs([]);
    setMoves(0);
    setLocked(false);
    setWon(false);
  };

  useEffect(() => {
    if (won) {
      const finalScore = Math.max(60, 260 - moves * 12);
      const rewardCoins = Math.max(12, Math.round(finalScore / 8));
      recordMinigameScore('memory-flip', finalScore, rewardCoins, 25);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  const handleFlip = (tile: FlipTile) => {
    if (locked || won) return;
    if (matchedPairs.includes(tile.pairId) || openIds.includes(tile.uid)) return;

    if (tile.side === 'ko') {
      speakKorean(tile.koSpeak, { rate: state.ttsRate });
    }

    const nextOpen = [...openIds, tile.uid];
    setOpenIds(nextOpen);

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [firstUid, secondUid] = nextOpen;
      const first = tiles.find((t) => t.uid === firstUid);
      const second = tiles.find((t) => t.uid === secondUid);

      if (first && second && first.pairId === second.pairId && first.side !== second.side) {
        playSfx('correct', state.soundOn);
        const nextMatched = [...matchedPairs, first.pairId];
        setMatchedPairs(nextMatched);
        setOpenIds([]);
        setLocked(false);
        if (nextMatched.length === 6) {
          setWon(true);
        }
      } else {
        playSfx('wrong', state.soundOn);
        window.setTimeout(() => {
          setOpenIds([]);
          setLocked(false);
        }, 720);
      }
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
        <div className="text-sm font-black text-[#564238]">🃏 Lật Thẻ Nhớ Đôi (4×3)</div>
      </div>

      <div className="flex items-center justify-between text-xs font-black">
        <span className="px-2.5 py-1 rounded-full bg-[#D6F5E7] text-[#2F6F55]">
          Đã ghép: {matchedPairs.length}/6 cặp
        </span>
        <span className="px-2.5 py-1 rounded-full bg-[#FFF2CC] text-[#6B4E16]">
          Số lượt lật: {moves}
        </span>
        <button
          type="button"
          onClick={resetGame}
          className="px-2.5 py-1 rounded-full bg-[#FFE0EB] text-[#8E3B5A] inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" /> Ván mới
        </button>
      </div>

      {won ? (
        <div className="text-center py-6 space-y-4 animate-fade">
          <div className="flex justify-center">
            <Mascot who="usagi" mood="cheer" outfitId={state.cafeRpg.equippedOutfit} className="w-20 h-20" />
          </div>
          <h2 className="text-2xl font-black text-[#564238]">🎉 Siêu trí nhớ! Hoàn thành trong {moves} lượt!</h2>
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={resetGame}
              className="btn-3d px-5 py-2.5 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Chơi ván mới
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
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {tiles.map((tile) => {
            const isMatched = matchedPairs.includes(tile.pairId);
            const isRevealed = isMatched || openIds.includes(tile.uid);
            return (
              <button
                key={tile.uid}
                type="button"
                onClick={() => handleFlip(tile)}
                className={`h-24 sm:h-28 rounded-2xl border-2 p-2 text-center transition-all flex flex-col items-center justify-center ${
                  isMatched
                    ? 'bg-[#D6F5E7] border-[#2F6F55] text-[#2F6F55]'
                    : isRevealed
                      ? tile.side === 'ko'
                        ? 'bg-[#DCF0FF] border-[#564238] text-[#564238]'
                        : 'bg-[#FFE0EB] border-[#564238] text-[#564238]'
                      : 'btn-3d bg-gradient-to-br from-[#FFF2CC] to-[#FFE0EB] border-[#564238] shadow-[0_3px_0_#564238]'
                }`}
              >
                {isRevealed ? (
                  <>
                    <div
                      className={`font-black leading-tight ${
                        tile.side === 'ko' ? 'font-kr text-base sm:text-lg' : 'text-xs sm:text-sm'
                      }`}
                    >
                      {tile.label}
                    </div>
                    {tile.sub && (
                      <div className="text-[10px] font-bold text-[#6B4E16] mt-0.5 line-clamp-1">
                        {tile.sub}
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-2xl">🐾</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
