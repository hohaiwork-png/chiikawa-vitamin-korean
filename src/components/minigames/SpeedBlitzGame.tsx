import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Flame, Play, RotateCcw, Zap } from 'lucide-react';
import { GRAMMAR_DRILLS } from '../../data/curriculum';
import { PRON_GUIDE_RULES } from '../../data/phonetics';
import { useProgress } from '../../context/ProgressContext';
import { playSfx } from '../../services/audioService';
import { Mascot } from '../Mascot';

interface SpeedBlitzGameProps {
  onExit: () => void;
}

interface BlitzQ {
  prompt: string;
  tag: string;
  options: string[];
  ans: number;
}

function buildBlitzQuestions(): BlitzQ[] {
  const fromGrammar: BlitzQ[] = GRAMMAR_DRILLS.map((d) => ({
    prompt: d.prompt,
    tag: d.category === 'particle' ? '🧩 Tiểu từ' : '⚙️ Ngữ pháp',
    options: d.options,
    ans: d.ans,
  }));
  const allPronExamples = PRON_GUIDE_RULES.flatMap((r) => r.examples);
  const fromPhonetics: BlitzQ[] = allPronExamples.map((ex) => {
    const distractors = allPronExamples
      .filter((other) => other.pron !== ex.pron)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((other) => other.pron);
    const options = [ex.pron, ...distractors].sort(() => Math.random() - 0.5);
    return {
      prompt: `Từ "${ex.ko}" (${ex.vi}) phát âm chuẩn là gì?`,
      tag: '🔊 Phát âm chuẩn',
      options,
      ans: options.indexOf(ex.pron),
    };
  });
  return [...fromGrammar, ...fromPhonetics].sort(() => Math.random() - 0.5);
}

export const SpeedBlitzGame: React.FC<SpeedBlitzGameProps> = ({ onExit }) => {
  const { state, recordMinigameScore } = useProgress();
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [questions, setQuestions] = useState<BlitzQ[]>(() => buildBlitzQuestions());
  const [qIdx, setQIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'wrong' | null>(null);

  const current = useMemo(() => questions[qIdx % Math.max(1, questions.length)], [questions, qIdx]);
  const feverMult = combo >= 6 ? 3 : combo >= 3 ? 2 : 1;

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('done');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done') {
      const rewardCoins = Math.max(10, Math.round(score / 8));
      const rewardXp = Math.max(10, correct * 3);
      recordMinigameScore('speed-blitz', score, rewardCoins, rewardXp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const startGame = () => {
    setQuestions(buildBlitzQuestions());
    setQIdx(0);
    setTimeLeft(60);
    setScore(0);
    setCorrect(0);
    setCombo(0);
    setFlash(null);
    setPhase('playing');
  };

  const handleAnswer = (optIdx: number) => {
    if (phase !== 'playing' || !current) return;
    if (optIdx === current.ans) {
      playSfx('correct', state.soundOn);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrect((c) => c + 1);
      const mult = nextCombo >= 6 ? 3 : nextCombo >= 3 ? 2 : 1;
      setScore((s) => s + 15 * mult);
      setFlash('ok');
    } else {
      playSfx('wrong', state.soundOn);
      setCombo(0);
      setFlash('wrong');
    }
    window.setTimeout(() => {
      setFlash(null);
      setQIdx((i) => i + 1);
    }, 260);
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
        <div className="text-sm font-black text-[#564238]">⚡ Siêu Tốc Phát Âm &amp; Tiểu Từ 60s</div>
      </div>

      {phase === 'ready' && (
        <div className="text-center py-6 space-y-4">
          <div className="flex justify-center">
            <Mascot who="usagi" mood="cheer" outfitId={state.cafeRpg.equippedOutfit} className="w-20 h-20" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-[#564238]">Thử Thách Phản Xạ 60 Giây!</h2>
            <p className="text-xs sm:text-sm font-bold text-[#7D6654] max-w-md mx-auto">
              Trả lời liên tục các câu phát âm chuẩn &amp; tiểu từ trong 60 giây. Đạt chuỗi đúng liên tiếp để kích hoạt <strong>Combo Fever x2 / x3</strong>!
            </p>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="btn-3d px-6 py-3 rounded-2xl bg-[#FFE08A] border-2 border-[#564238] shadow-[0_4px_0_#564238] text-sm font-black text-[#564238] inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" /> Bắt đầu 60 giây!
          </button>
        </div>
      )}

      {phase === 'playing' && current && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-black flex-wrap gap-2">
            <span className={`px-3 py-1 rounded-full ${timeLeft <= 10 ? 'bg-rose-200 text-rose-800' : 'bg-[#DCF0FF] text-[#355C7D]'}`}>
              ⏱️ {timeLeft}s
            </span>
            <span className="px-3 py-1 rounded-full bg-[#FFE0EB] text-[#8E3B5A]">
              ⭐ {score} điểm
            </span>
            <span
              className={`px-3 py-1 rounded-full inline-flex items-center gap-1 ${
                feverMult >= 3
                  ? 'bg-[#FFE08A] text-[#6B4E16]'
                  : feverMult === 2
                    ? 'bg-[#D6F5E7] text-[#2F6F55]'
                    : 'bg-[#FFF7E6] text-[#6E5644]'
              }`}
            >
              {feverMult >= 2 ? <Flame className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5" />}
              Combo {combo} (x{feverMult})
            </span>
          </div>

          <div className="h-2.5 rounded-full bg-[#FFF2CC] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${timeLeft <= 10 ? 'bg-rose-400' : 'bg-[#FF9BB8]'}`}
              style={{ width: `${(timeLeft / 60) * 100}%` }}
            />
          </div>

          <div
            className={`rounded-3xl border-2 p-5 space-y-2 transition ${
              flash === 'ok'
                ? 'bg-[#D6F5E7] border-[#2F6F55]'
                : flash === 'wrong'
                  ? 'bg-rose-100 border-rose-500'
                  : 'bg-[#FFFDFB] border-[#F4E1E6]'
            }`}
          >
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF2CC] text-[10px] font-black text-[#6B4E16]">
              {current.tag}
            </span>
            <div className="font-kr text-base sm:text-lg font-black text-[#564238] leading-snug">
              {current.prompt}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {current.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAnswer(idx)}
                className="btn-3d p-3.5 rounded-2xl bg-white hover:bg-[#FFF5F8] border-2 border-[#564238] shadow-[0_3px_0_#564238] font-kr text-sm sm:text-base font-black text-[#564238]"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="text-center py-6 space-y-4 animate-fade">
          <div className="flex justify-center">
            <Mascot who="usagi" mood="proud" outfitId={state.cafeRpg.equippedOutfit} className="w-20 h-20" />
          </div>
          <h2 className="text-2xl font-black text-[#564238]">⚡ Hết giờ! Đạt {score} điểm!</h2>
          <p className="text-sm font-bold text-[#6E5644]">
            Trả lời chuẩn <strong>{correct}</strong> câu trong 60 giây!
          </p>
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={startGame}
              className="btn-3d px-5 py-2.5 rounded-2xl bg-[#FFE08A] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Thử lại 60s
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
