import React, { useMemo, useState } from 'react';
import { ArrowLeft, Heart, Lightbulb, RotateCcw, Shield, Sparkles, Swords } from 'lucide-react';
import { getRecipe, type VipBossDefinition } from '../../data/cafeCatalog';
import { GRAMMAR_DRILLS, UNITS, getAllCombinedVocab } from '../../data/curriculum';
import { useProgress } from '../../context/ProgressContext';
import { playSfx, speakKorean } from '../../services/audioService';
import { Mascot } from '../Mascot';

interface VipBossBattleProps {
  boss: VipBossDefinition;
  onExit: () => void;
}

interface BossQ {
  prompt: string;
  options: string[];
  ans: number;
  explanation: string;
  speakKo?: string;
}

function buildBossQuestions(boss: VipBossDefinition): BossQ[] {
  const chapterUnits = UNITS.filter((u) => u.chapterId === boss.chapterId);
  const questions: BossQ[] = [];

  // 1. Pull real quizzes from this chapter's units
  for (const u of chapterUnits) {
    for (const q of u.quiz) {
      questions.push({
        prompt: q.q,
        options: q.options,
        ans: q.ans,
        explanation: q.exp,
      });
    }
  }

  // 2. Pull vocab recognition questions from this chapter's units
  const allVocab = getAllCombinedVocab();
  for (const u of chapterUnits) {
    for (const v of u.vocab.slice(0, 2)) {
      const distractors = allVocab
        .filter((x) => x.vi !== v.vi)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((x) => x.vi);
      const opts = [v.vi, ...distractors].sort(() => Math.random() - 0.5);
      questions.push({
        prompt: `Thực khách hỏi: "${v.ko}" có nghĩa là gì?`,
        options: opts,
        ans: opts.indexOf(v.vi),
        explanation: `${v.ko} (${v.pron}) = ${v.vi}.`,
        speakKo: v.ko,
      });
    }
  }

  // 3. Top up with grammar drills so every boss has plenty of varied questions
  for (const d of [...GRAMMAR_DRILLS].sort(() => Math.random() - 0.5).slice(0, 6)) {
    questions.push({
      prompt: d.prompt,
      options: d.options,
      ans: d.ans,
      explanation: d.explanation,
    });
  }

  return questions.sort(() => Math.random() - 0.5);
}

export const VipBossBattle: React.FC<VipBossBattleProps> = ({ boss, onExit }) => {
  const { state, completeBossBattle, useCafePowerUp, addMistake } = useProgress();
  const questions = useMemo(() => buildBossQuestions(boss), [boss]);
  const [qIdx, setQIdx] = useState(0);
  const [bossHp, setBossHp] = useState(boss.maxHp);
  const [playerHp, setPlayerHp] = useState(5);
  const [combo, setCombo] = useState(0);
  const [hiddenOpts, setHiddenOpts] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [battleLog, setBattleLog] = useState<string>(`“${boss.introKo}” — ${boss.introVi}`);
  const [outcome, setOutcome] = useState<'fighting' | 'won' | 'lost'>('fighting');
  const [rewardInfo, setRewardInfo] = useState<{ earnedCoins: number; unlockedRecipeId?: string } | null>(null);

  const current = questions[qIdx % Math.max(1, questions.length)];
  const unlockRecipe = getRecipe(boss.unlockRecipeId);

  const restart = () => {
    setQIdx(0);
    setBossHp(boss.maxHp);
    setPlayerHp(5);
    setCombo(0);
    setHiddenOpts([]);
    setPicked(null);
    setOutcome('fighting');
    setRewardInfo(null);
    setBattleLog(`“${boss.introKo}” — ${boss.introVi}`);
  };

  const handleUseHint = () => {
    if (picked !== null || hiddenOpts.length > 0 || outcome !== 'fighting') return;
    const ok = useCafePowerUp('hint5050');
    if (!ok) return;
    const wrongIndices = current.options
      .map((_, i) => i)
      .filter((i) => i !== current.ans)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    setHiddenOpts(wrongIndices);
  };

  const handleUsePotion = () => {
    if (outcome !== 'fighting' || playerHp >= 5) return;
    const ok = useCafePowerUp('heartPotion');
    if (!ok) return;
    setPlayerHp(5);
    setBattleLog('💖 Bạn đã uống Bình Hồi Tim Dâu Tây — hồi đầy 5/5 HP!');
  };

  const handlePick = (optIdx: number) => {
    if (picked !== null || outcome !== 'fighting') return;
    setPicked(optIdx);

    if (optIdx === current.ans) {
      playSfx('correct', state.soundOn);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const dmg = nextCombo >= 3 ? 2 : 1; // Crit on 3+ combo!
      const nextBossHp = Math.max(0, bossHp - dmg);
      setBossHp(nextBossHp);
      setBattleLog(
        dmg >= 2
          ? `🔥 CHÍ MẠNG x2 sát thương! (Combo ${nextCombo}) — ${current.explanation}`
          : `✨ Chính xác! Gây 1 sát thương — ${current.explanation}`,
      );
      if (nextBossHp <= 0) {
        const res = completeBossBattle(boss.id);
        setRewardInfo(res);
        setOutcome('won');
        speakKorean(boss.defeatKo, { rate: state.ttsRate });
      }
    } else {
      playSfx('wrong', state.soundOn);
      setCombo(0);
      const nextPlayerHp = Math.max(0, playerHp - 1);
      setPlayerHp(nextPlayerHp);
      setBattleLog(`💔 Sai mất rồi! Đáp án đúng: ${current.options[current.ans]} — ${current.explanation}`);
      addMistake({
        source: 'minigame',
        prompt: current.prompt,
        correctAnswer: current.options[current.ans],
        userAnswer: current.options[optIdx],
        explanation: current.explanation,
      });
      if (nextPlayerHp <= 0) {
        setOutcome('lost');
      }
    }
  };

  const handleNextTurn = () => {
    setPicked(null);
    setHiddenOpts([]);
    setQIdx((i) => i + 1);
  };

  return (
    <div className="chii-card p-5 space-y-4 animate-fade">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="px-3 py-1.5 rounded-xl bg-[#FFF7E6] border border-[#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Rời trận
        </button>
        <div className="text-xs sm:text-sm font-black text-[#8E3B5A] inline-flex items-center gap-1">
          <Swords className="w-4 h-4" /> Thực Khách VIP — Chương {boss.chapterId}
        </div>
      </div>

      {/* Arena Header: Player vs VIP Boss */}
      <div className="grid grid-cols-2 gap-3 rounded-3xl bg-gradient-to-r from-[#DCF0FF] via-[#FFF9F2] to-[#FFE0EB] border-2 border-[#564238] p-4">
        {/* Player Side */}
        <div className="flex flex-col items-center text-center space-y-1.5">
          <Mascot
            who={state.cafeRpg.companion}
            mood={outcome === 'won' ? 'cheer' : picked !== null && picked !== current.ans ? 'thinking' : 'happy'}
            outfitId={state.cafeRpg.equippedOutfit}
            className="w-16 h-16"
          />
          <div className="text-xs font-black text-[#564238]">Chủ quán {state.displayName}</div>
          <div className="flex items-center gap-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Heart
                key={i}
                className={`w-3.5 h-3.5 ${i < playerHp ? 'fill-rose-500 text-rose-500' : 'text-rose-200'}`}
              />
            ))}
          </div>
          {combo >= 2 && (
            <span className="px-2 py-0.5 rounded-full bg-[#FFE08A] text-[10px] font-black text-[#6B4E16]">
              🔥 Combo {combo} {combo >= 3 ? '(Chí mạng x2!)' : ''}
            </span>
          )}
        </div>

        {/* Boss Side */}
        <div className="flex flex-col items-center text-center space-y-1.5">
          <div className="relative">
            <Mascot
              who={boss.mascot}
              mood={outcome === 'won' ? 'thinking' : 'proud'}
              className="w-16 h-16"
            />
            <span className="absolute -top-1 -right-2 text-xl">{boss.emoji}</span>
          </div>
          <div className="text-xs font-black text-[#8E3B5A]">{boss.nameVi}</div>
          <div className="w-full max-w-[140px] h-3 rounded-full bg-white border border-[#564238] overflow-hidden">
            <div
              className="h-full bg-[#FF6B8B] transition-all duration-300"
              style={{ width: `${(bossHp / boss.maxHp) * 100}%` }}
            />
          </div>
          <div className="text-[10px] font-black text-[#6E5644]">
            HP Boss: {bossHp}/{boss.maxHp}
          </div>
        </div>
      </div>

      {/* Battle Log */}
      <div className="rounded-2xl bg-[#FFF7E6] border border-[#FFE08A] p-3 text-xs font-bold text-[#564238]">
        {battleLog}
      </div>

      {outcome === 'won' ? (
        <div className="rounded-3xl bg-[#D6F5E7] border-2 border-[#2F6F55] p-6 text-center space-y-3 animate-fade">
          <div className="text-3xl">🏆</div>
          <h2 className="text-xl font-black text-[#2F6F55]">Chiến Thắng Thực Khách VIP!</h2>
          <p className="font-kr text-sm font-black text-[#564238]">“{boss.defeatKo}”</p>
          <p className="text-xs font-bold text-[#466D5D]">{boss.defeatVi}</p>
          <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
            <span className="px-3 py-1 rounded-full bg-white text-xs font-black text-[#8E3B5A]">
              +{rewardInfo?.earnedCoins ?? boss.rewardCoins} 🍓 Xu Dâu
            </span>
            {unlockRecipe && (
              <span className="px-3 py-1 rounded-full bg-[#FFF2CC] text-xs font-black text-[#6B4E16]">
                📖 Công thức: {unlockRecipe.emoji} {unlockRecipe.viName} (+{unlockRecipe.bonusPct}% 🍓)
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onExit}
            className="btn-3d mt-2 px-6 py-2.5 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238]"
          >
            Quay về Quán Cà Phê Seoul ✨
          </button>
        </div>
      ) : outcome === 'lost' ? (
        <div className="rounded-3xl bg-rose-50 border-2 border-rose-300 p-6 text-center space-y-3 animate-fade">
          <div className="text-3xl">😿</div>
          <h2 className="text-xl font-black text-rose-700">Chưa vượt qua Thực khách VIP lần này!</h2>
          <p className="text-xs font-bold text-[#6E5644]">
            Đừng buồn nhé — các câu vừa sai đã lưu vào Sổ lỗi sai. Thử thách lại ngay nào!
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={restart}
              className="btn-3d px-5 py-2.5 rounded-2xl bg-[#A8E6CF] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-4 h-4" /> Đấu lại
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn-3d px-5 py-2.5 rounded-2xl bg-white border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238]"
            >
              Quay lại
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Power-ups Bar */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-black text-[#8C7360] inline-flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> Trả lời đúng 3 câu liên tiếp để Chí mạng x2!
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUseHint}
                disabled={picked !== null || hiddenOpts.length > 0 || (state.cafeRpg.powerUps?.hint5050 ?? 0) <= 0}
                className="px-3 py-1.5 rounded-xl bg-[#FFF2CC] hover:bg-[#FFE08A] disabled:opacity-45 border border-[#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1"
              >
                <Lightbulb className="w-3.5 h-3.5" /> 50/50 ({state.cafeRpg.powerUps?.hint5050 ?? 0})
              </button>
              <button
                type="button"
                onClick={handleUsePotion}
                disabled={playerHp >= 5 || (state.cafeRpg.powerUps?.heartPotion ?? 0) <= 0}
                className="px-3 py-1.5 rounded-xl bg-[#FFE0EB] hover:bg-[#FFB8D0] disabled:opacity-45 border border-[#564238] text-xs font-black text-[#8E3B5A] inline-flex items-center gap-1"
              >
                💖 Hồi Tim ({state.cafeRpg.powerUps?.heartPotion ?? 0})
              </button>
            </div>
          </div>

          {/* Question */}
          <div className="rounded-2xl bg-[#FFFDFB] border-2 border-[#F4E1E6] p-4 space-y-2">
            <div className="font-kr text-base sm:text-lg font-black text-[#564238] whitespace-pre-line">
              {current.prompt}
            </div>
            {current.speakKo && (
              <button
                type="button"
                onClick={() => speakKorean(current.speakKo!, { rate: state.ttsRate })}
                className="px-3 py-1 rounded-xl bg-[#DCF0FF] text-[#355C7D] text-xs font-black"
              >
                🔊 Nghe phát âm
              </button>
            )}
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {current.options.map((opt, idx) => {
              const isHidden = hiddenOpts.includes(idx);
              const isAns = idx === current.ans;
              const isPicked = picked === idx;
              let cls = 'bg-white border-[#564238] shadow-[0_3px_0_#564238] text-[#564238] hover:bg-[#FFF5F8]';
              if (picked !== null) {
                if (isAns) cls = 'bg-[#D6F5E7] border-[#2F6F55] text-[#2F6F55]';
                else if (isPicked) cls = 'bg-rose-100 border-rose-500 text-rose-700';
                else cls = 'opacity-45 bg-[#FFFDFB] border-[#F4E1E6]';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isHidden || picked !== null}
                  onClick={() => handlePick(idx)}
                  className={`btn-3d p-3.5 rounded-2xl border-2 font-kr text-sm font-black text-left transition ${
                    isHidden ? 'opacity-15 line-through bg-[#FFF7E6] border-[#F4E1E6]' : cls
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextTurn}
                className="btn-3d px-5 py-2.5 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1"
              >
                <Sparkles className="w-4 h-4" /> Lượt tấn công tiếp theo →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
