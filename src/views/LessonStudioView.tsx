import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  Mic,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type { LessonTab, Unit } from '../types/curriculum';
import { getChapter, getTopicsForUnit, getUnit, UNITS } from '../data/curriculum';
import { getRoleplayForUnit } from '../data/roleplay30';
import { useProgress } from '../context/ProgressContext';
import { matchKoreanSpeech, type SpeechMatchResult } from '../engines/speechMatcher';
import { naverDictUrl } from '../engines/pronunciationEngine';
import {
  inferVoiceGender,
  playDialogueSequence,
  playSfx,
  speakKorean,
  stopKoreanAudio,
} from '../services/audioService';
import { Mascot } from '../components/Mascot';
import { PronunciationBadge } from '../components/PronunciationBadge';
import { SmartHangulCanvas } from '../components/SmartHangulCanvas';

type PracticeItem =
  | { kind: 'builder'; vi: string; tokens: string[]; bank: string[] }
  | { kind: 'listen'; ko: string; vi: string; options: string[] }
  | { kind: 'quiz'; q: string; options: string[]; ans: number; exp: string };

function buildPracticeSession(unit: Unit): PracticeItem[] {
  const items: PracticeItem[] = [];
  if (unit.builder) {
    const bank = [...unit.builder.tokens, ...unit.builder.distractors].sort((a, b) =>
      a.localeCompare(b),
    );
    items.push({
      kind: 'builder',
      vi: unit.builder.vi,
      tokens: unit.builder.tokens,
      bank,
    });
  }
  if (unit.vocab.length >= 3) {
    const target = unit.vocab[0];
    const distractors = unit.vocab.slice(1, 4).map((v) => v.vi);
    const options = [target.vi, ...distractors].sort((a, b) => a.localeCompare(b));
    items.push({ kind: 'listen', ko: target.ko, vi: target.vi, options });
  }
  for (const q of unit.quiz) {
    items.push({ kind: 'quiz', ...q });
  }
  return items;
}

export const LessonStudioView: React.FC = () => {
  const {
    state,
    aiRoleplayEnabled,
    setView,
    setLessonTab,
    openTopic,
    openTopicInSrs,
    showToast,
    markSpokenUnit,
    markRoleplayComplete,
    markUnitComplete,
    loseHeart,
    addMistake,
  } = useProgress();

  const unit = getUnit(state.activeUnitId);
  const chapter = getChapter(unit.chapterId);
  const roleplay = getRoleplayForUnit(unit.id);
  const linkedTopics = useMemo(() => getTopicsForUnit(unit.id), [unit.id]);
  const [showSuppTopics, setShowSuppTopics] = useState(true);

  const unitIndex = UNITS.findIndex((u) => u.id === unit.id);
  const nextUnit = unitIndex >= 0 && unitIndex + 1 < UNITS.length ? UNITS[unitIndex + 1] : null;

  // --- Roleplay State (Hybrid: Scripted 3-turn Offline + Gemini AI Free-form) ---
  const [rpMode, setRpMode] = useState<'scripted' | 'ai'>('scripted');
  const [turnIdx, setTurnIdx] = useState(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState(0);
  const [showHint, setShowHint] = useState(true);
  const [rpLog, setRpLog] = useState<
    { role: 'partner' | 'learner'; ko: string; vi?: string; badge?: string }[]
  >([]);
  const [rpFinished, setRpFinished] = useState(false);

  // Mic & phoneme-aware matching state
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [matchResult, setMatchResult] = useState<SpeechMatchResult | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const speechRecRef = useRef<any>(null);

  // AI Free-form roleplay state
  const [aiHistory, setAiHistory] = useState<
    { role: 'partner' | 'learner'; ko: string; vi?: string; feedback?: string }[]
  >([]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Duolingo Practice Session State
  const practiceItems = useMemo(() => buildPracticeSession(unit), [unit]);
  const [pIdx, setPIdx] = useState(0);
  const [pPickedTokens, setPPickedTokens] = useState<string[]>([]);
  const [pSelectedOpt, setPSelectedOpt] = useState<string | number | null>(null);
  const [pFeedback, setPFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [pCombo, setPCombo] = useState(0);
  const [pDone, setPDone] = useState(false);

  // Dialogue Playback State
  const [showDialogueVi, setShowDialogueVi] = useState(true);
  const [playingLineIdx, setPlayingLineIdx] = useState<number | null>(null);

  // Reset per-unit ephemeral state when unit changes
  useEffect(() => {
    stopKoreanAudio();
    setTurnIdx(0);
    setSelectedChoiceIdx(0);
    setRpLog([]);
    setRpFinished(false);
    setSpokenText('');
    setMatchResult(null);
    setAiHistory([
      {
        role: 'partner',
        ko: roleplay.turns[0].partnerKo,
        vi: roleplay.turns[0].partnerVi,
      },
    ]);
    setAiInput('');
    setPIdx(0);
    setPPickedTokens([]);
    setPSelectedOpt(null);
    setPFeedback(null);
    setPCombo(0);
    setPDone(false);
    setPlayingLineIdx(null);
  }, [unit.id, roleplay]);

  const currentTurn = roleplay.turns[Math.min(turnIdx, roleplay.turns.length - 1)];
  const activeChoice = currentTurn.choices[Math.min(selectedChoiceIdx, currentTurn.choices.length - 1)];

  const startMicForTarget = (targetKo: string, onTranscript?: (said: string) => void) => {
    const win = window as unknown as {
      SpeechRecognition?: new () => Record<string, unknown>;
      webkitSpeechRecognition?: new () => Record<string, unknown>;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      showToast('Trình duyệt chưa hỗ trợ Mic — hãy đọc to rồi bấm "Tự nói xong" nhé!');
      return;
    }
    try {
      if (speechRecRef.current) speechRecRef.current.abort();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rec: any = new SR();
      speechRecRef.current = rec;
      rec.lang = 'ko-KR';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setIsRecording(true);
      setSpokenText('');
      setMatchResult(null);

      rec.onresult = (event: { results: { 0: { 0: { transcript: string } } } }) => {
        const said = event.results?.[0]?.[0]?.transcript || '';
        setSpokenText(said);
        setIsRecording(false);
        if (onTranscript) {
          onTranscript(said);
          return;
        }
        const res = matchKoreanSpeech(targetKo, said);
        setMatchResult(res);
        playSfx(res.passed ? 'correct' : 'wrong', state.soundOn);
        if (res.passed) {
          markSpokenUnit(unit.id);
        }
      };
      rec.onerror = () => {
        setIsRecording(false);
        showToast('Không thu được mic (hoặc bị chặn quyền) — hãy tự đọc to rồi bấm xác nhận nhé!');
      };
      rec.onend = () => setIsRecording(false);
      rec.start();
    } catch {
      setIsRecording(false);
      showToast('Không thể mở mic trên trình duyệt này.');
    }
  };

  const commitTurnAndAdvance = (spokenDisplay?: string, scoreBadge?: string) => {
    const choice = activeChoice;
    const updatedLog = [
      ...rpLog,
      { role: 'partner' as const, ko: currentTurn.partnerKo, vi: currentTurn.partnerVi },
      {
        role: 'learner' as const,
        ko: spokenDisplay || choice.ko,
        vi: choice.vi,
        badge: scoreBadge,
      },
      {
        role: 'partner' as const,
        ko: choice.partnerFollowUpKo,
        vi: choice.partnerFollowUpVi,
      },
    ];
    setRpLog(updatedLog);
    setSpokenText('');
    setMatchResult(null);
    playSfx('correct', state.soundOn);
    speakKorean(choice.partnerFollowUpKo, {
      rate: state.ttsRate,
      gender: roleplay.partnerGender,
    });

    if (turnIdx + 1 >= roleplay.turns.length) {
      setRpFinished(true);
      markRoleplayComplete(unit.id);
    } else {
      setTurnIdx((t) => t + 1);
      setSelectedChoiceIdx(0);
    }
  };

  const sendAiRoleplay = async (overrideMsg?: string) => {
    const msg = (overrideMsg ?? aiInput).trim();
    if (!msg || aiLoading) return;
    setAiInput('');
    setAiLoading(true);
    const nextHist = [...aiHistory, { role: 'learner' as const, ko: msg }];
    setAiHistory(nextHist);

    try {
      const res = await fetch('/api/roleplay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unitTitle: `${unit.koTitle} — ${unit.viTitle}`,
          setting: roleplay.setting,
          partnerName: roleplay.partnerName,
          targetGrammar: roleplay.targetGrammar,
          vocabList: unit.vocab.map((v) => `${v.ko} (${v.vi})`),
          history: nextHist.map((h) => ({ role: h.role, text: h.ko })),
          learnerMessage: msg,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Không gọi được AI Roleplay — kiểm tra GEMINI_API_KEY.');
      } else {
        setAiHistory((prev) => [
          ...prev,
          {
            role: 'partner',
            ko: data.replyKo,
            vi: data.replyVi,
            feedback: data.feedbackVi,
          },
        ]);
        speakKorean(data.replyKo, { rate: state.ttsRate, gender: roleplay.partnerGender });
        markSpokenUnit(unit.id, 10);
      }
    } catch {
      showToast('Chưa kết nối được Express API server cho AI Roleplay.');
    } finally {
      setAiLoading(false);
    }
  };

  // --- Duolingo Practice Handlers ---
  const activePractice = practiceItems[pIdx];

  const handleCheckPractice = () => {
    if (!activePractice || pFeedback) return;
    let isCorrect = false;
    let correctStr = '';
    let explanation = '';

    if (activePractice.kind === 'builder') {
      isCorrect = pPickedTokens.join(' ') === activePractice.tokens.join(' ');
      correctStr = activePractice.tokens.join(' ');
      explanation = `Câu đúng: "${correctStr}" (${activePractice.vi})`;
    } else if (activePractice.kind === 'listen') {
      isCorrect = pSelectedOpt === activePractice.vi;
      correctStr = `${activePractice.ko} = ${activePractice.vi}`;
      explanation = `Từ vừa đọc là ${activePractice.ko} (${activePractice.vi}).`;
    } else {
      isCorrect = pSelectedOpt === activePractice.ans;
      correctStr = activePractice.options[activePractice.ans];
      explanation = activePractice.exp;
    }

    if (isCorrect) {
      playSfx('correct', state.soundOn);
      setPCombo((c) => c + 1);
      setPFeedback({ ok: true, msg: `🎉 Chính xác! ${explanation}` });
    } else {
      playSfx('wrong', state.soundOn);
      setPCombo(0);
      loseHeart();
      setPFeedback({ ok: false, msg: `💡 Chưa đúng rồi! ${explanation}` });
      addMistake({
        source: 'quiz',
        unitId: unit.id,
        prompt:
          activePractice.kind === 'quiz'
            ? activePractice.q
            : activePractice.kind === 'builder'
              ? `Ghép câu: "${activePractice.vi}"`
              : `Nghe từ: "${activePractice.ko}"`,
        correctAnswer: correctStr,
        explanation,
      });
    }
  };

  const handleNextPractice = () => {
    if (pIdx + 1 >= practiceItems.length) {
      setPDone(true);
      markUnitComplete(unit.id);
    } else {
      setPIdx((i) => i + 1);
      setPPickedTokens([]);
      setPSelectedOpt(null);
      setPFeedback(null);
    }
  };

  const TABS: { id: LessonTab; label: string }[] = [
    { id: 'output', label: '🎙️ Output Roleplay' },
    { id: 'write', label: '✍️ Viết Canvas' },
    { id: 'practice', label: '🎮 Luyện Duolingo' },
    { id: 'study', label: '📚 Từ & Ngữ pháp' },
    { id: 'dialogue', label: '💬 Hội thoại' },
  ];

  return (
    <div className="animate-fade max-w-4xl mx-auto space-y-5 pb-20 lg:pb-8">
      {/* Lesson Top Bar */}
      <div className="chii-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setView('roadmap')}
            className="p-2 rounded-xl bg-[#FFF2CC] hover:bg-[#FFE599] border border-[#FFE08A] text-[#564238] shrink-0"
            title="Quay lại Lộ trình"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFE0EB] text-[#8E3B5A] text-[11px] font-black">
                Quyển {unit.book} • Bài {unit.code}
              </span>
              {chapter && (
                <span className="text-[11px] font-bold text-[#8C7360]">
                  Chương {chapter.num}: {chapter.ko}
                </span>
              )}
            </div>
            <h1 className="font-kr font-black text-lg sm:text-xl text-[#564238] truncate mt-0.5">
              {unit.koTitle}
            </h1>
            <p className="text-xs font-bold text-[#7D6654]">{unit.viTitle}</p>
          </div>
        </div>

        <select
          value={unit.id}
          onChange={(e) => setView('lesson', { unitId: e.target.value, lessonTab: state.lessonTab })}
          className="px-3 py-2 rounded-xl bg-[#FFFBF7] border-2 border-[#F4E1E6] text-xs font-extrabold text-[#564238] max-w-[230px]"
          aria-label="Chuyển nhanh bài học"
        >
          {UNITS.map((u) => (
            <option key={u.id} value={u.id}>
              Q{u.book} {u.code}: {u.koTitle}
            </option>
          ))}
        </select>
      </div>

      {/* 5 Lesson Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {TABS.map((t) => {
          const active = state.lessonTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setLessonTab(t.id)}
              className={`px-3.5 py-2.5 rounded-2xl border-2 text-xs font-black whitespace-nowrap transition ${
                active
                  ? 'bg-[#FFB8D0] text-[#564238] border-[#564238] shadow-[0_3px_0_#564238]'
                  : 'bg-white text-[#6E5644] border-[#F4E1E6] hover:bg-[#FFF5F8]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OUTPUT-FIRST HYBRID ROLEPLAY STUDIO */}
      {state.lessonTab === 'output' && (
        <div className="chii-card p-5 sm:p-6 space-y-5">
          {/* Mode Switch & Scenario Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-[#FFE0EB] text-[#8E3B5A] text-xs font-black">
                  📍 {roleplay.setting}
                </span>
                {state.roleplayCompletedUnits.includes(unit.id) && (
                  <span className="px-2.5 py-1 rounded-full bg-[#D6F5E7] text-[#2F6F55] text-xs font-black">
                    ✓ Đã hoàn thành Roleplay
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#6E5644]">{roleplay.goalVi}</p>
            </div>

            <div className="inline-flex p-1 rounded-2xl bg-[#FFFBF7] border-2 border-[#F4E1E6]">
              <button
                type="button"
                onClick={() => setRpMode('scripted')}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition inline-flex items-center gap-1 ${
                  rpMode === 'scripted' ? 'bg-[#DCF0FF] text-[#355C7D]' : 'text-[#7D6654]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" /> Kịch bản 3 lượt
              </button>
              <button
                type="button"
                onClick={() => setRpMode('ai')}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition inline-flex items-center gap-1 ${
                  rpMode === 'ai' ? 'bg-[#EAE2FF] text-[#5B4485]' : 'text-[#7D6654]'
                }`}
              >
                <Bot className="w-3.5 h-3.5" /> AI Roleplay
              </button>
            </div>
          </div>

          {rpMode === 'scripted' ? (
            <div className="space-y-4">
              {/* Turn Progress */}
              <div className="flex items-center justify-between text-xs font-black text-[#7D6654]">
                <span>
                  Lượt hội thoại {Math.min(turnIdx + 1, roleplay.turns.length)}/{roleplay.turns.length}
                </span>
                <div className="flex gap-1.5">
                  {roleplay.turns.map((t) => (
                    <span
                      key={t.turnIndex}
                      className={`h-2.5 w-9 rounded-full transition ${
                        rpFinished || t.turnIndex < turnIdx
                          ? 'bg-[#A8E6CF]'
                          : t.turnIndex === turnIdx
                            ? 'bg-[#FFB8D0]'
                            : 'bg-[#F4E1E6]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Conversation History Log */}
              {rpLog.length > 0 && (
                <div className="space-y-2.5 p-3.5 rounded-2xl bg-[#FFFBF7] border border-[#F4E1E6] max-h-60 overflow-y-auto">
                  {rpLog.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.role === 'learner' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-xs sm:text-sm ${
                          msg.role === 'learner'
                            ? 'bg-[#FFE0EB] text-[#564238] border border-[#FFB8D0]'
                            : 'bg-[#DCF0FF] text-[#564238] border border-[#A8DAFF]'
                        }`}
                      >
                        <div className="font-kr font-black">{msg.ko}</div>
                        {msg.vi && <div className="text-[11px] text-[#6E5644] mt-0.5">{msg.vi}</div>}
                        {msg.badge && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-white text-[10px] font-black text-[#2F6F55]">
                            {msg.badge}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {rpFinished ? (
                <div className="p-6 rounded-3xl bg-gradient-to-br from-[#D6F5E7] to-[#FFF2CC] border-2 border-[#66BC99] text-center space-y-3">
                  <div className="flex justify-center">
                    <Mascot who={roleplay.partnerMascot} className="w-16 h-16 float-slow" />
                  </div>
                  <div className="font-kr font-black text-xl text-[#564238]">{roleplay.closingKo}</div>
                  <p className="text-sm font-bold text-[#2F6F55]">{roleplay.closingVi}</p>
                  <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTurnIdx(0);
                        setSelectedChoiceIdx(0);
                        setRpLog([]);
                        setRpFinished(false);
                      }}
                      className="px-4 py-2.5 rounded-2xl bg-white border-2 border-[#564238] text-xs font-black inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Đóng vai lại nhánh khác
                    </button>
                    <button
                      type="button"
                      onClick={() => setLessonTab('write')}
                      className="btn-3d px-5 py-2.5 rounded-2xl bg-[#FFE08A] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_3px_0_#564238]"
                    >
                      ✍️ Bước tiếp theo: Viết tay Canvas →
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Partner Bubble */}
                  <div className="p-4 rounded-3xl bg-[#EEF7FF] border-2 border-[#A8DAFF] flex items-start gap-3.5">
                    <Mascot who={roleplay.partnerMascot} className="w-14 h-14" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-black text-[#355C7D]">
                          {roleplay.partnerName} nói với bạn:
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              speakKorean(currentTurn.partnerKo, {
                                rate: state.ttsRate,
                                gender: roleplay.partnerGender,
                              })
                            }
                            className="btn-3d px-3 py-1 rounded-xl bg-[#A8DAFF] text-[#564238] text-xs font-black border border-[#564238] shadow-[0_2px_0_#564238] inline-flex items-center gap-1"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Nghe
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              speakKorean(currentTurn.partnerKo, {
                                rate: 0.7,
                                gender: roleplay.partnerGender,
                              })
                            }
                            className="px-2.5 py-1 rounded-xl bg-[#EAE2FF] text-[#5B4485] text-xs font-black"
                          >
                            🐢 0.7x
                          </button>
                        </div>
                      </div>
                      <div className="font-kr font-black text-lg text-[#564238] mt-1">
                        {currentTurn.partnerKo}
                      </div>
                      <PronunciationBadge text={currentTurn.partnerKo} compact />
                      <div className="text-xs text-[#6E5644] mt-1">{currentTurn.partnerVi}</div>
                    </div>
                  </div>

                  {/* Learner Response Area */}
                  <div className="p-5 rounded-3xl bg-[#FFF5F8] border-2 border-[#FFB8D0] space-y-4">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-start gap-2.5">
                        <Mascot who="chiikawa" className="w-11 h-11" />
                        <div>
                          <div className="text-[11px] font-black text-[#8E3B5A] uppercase">
                            Lượt của bạn — Chọn hướng trả lời &amp; Nói to!
                          </div>
                          <div className="font-black text-sm sm:text-base text-[#564238]">
                            {currentTurn.promptVi}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="px-3 py-1 rounded-xl bg-[#FFF2CC] hover:bg-[#FFE599] text-[#564238] text-xs font-black"
                      >
                        {showHint ? '🙈 Ẩn chữ mẫu (Tự nhớ)' : '👁️ Hiện câu mẫu'}
                      </button>
                    </div>

                    {/* Branching Choices */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentTurn.choices.map((ch, idx) => {
                        const selected = idx === selectedChoiceIdx;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => {
                              setSelectedChoiceIdx(idx);
                              setMatchResult(null);
                              setSpokenText('');
                            }}
                            className={`text-left p-3.5 rounded-2xl border-2 transition space-y-1 ${
                              selected
                                ? 'bg-white border-[#564238] shadow-[0_3px_0_#564238]'
                                : 'bg-white/70 border-[#F4E1E6] hover:border-[#FFB8D0]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#EAE2FF] text-[#5B4485]">
                                Ngữ pháp: {ch.grammarHint}
                              </span>
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakKorean(ch.ko, { rate: state.ttsRate });
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.stopPropagation();
                                    speakKorean(ch.ko, { rate: state.ttsRate });
                                  }
                                }}
                                className="p-1.5 rounded-lg bg-[#DCF0FF] text-[#355C7D]"
                                title="Nghe câu mẫu"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </span>
                            </div>
                            <div className="font-kr font-black text-base text-[#564238]">
                              {showHint ? ch.ko : '•••••• (Nhớ và nói theo nghĩa bên dưới)'}
                            </div>
                            <div className="text-xs font-semibold text-[#6E5644]">{ch.vi}</div>
                            {showHint && <PronunciationBadge text={ch.ko} compact />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Mic & Confirm Actions */}
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => startMicForTarget(activeChoice.ko)}
                        className={`btn-3d px-5 py-3 rounded-2xl text-xs sm:text-sm font-black border-2 border-[#564238] shadow-[0_4px_0_#564238] inline-flex items-center gap-2 ${
                          isRecording
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'bg-[#FFB8D0] hover:bg-[#FFA3C2] text-[#564238]'
                        }`}
                      >
                        <Mic className="w-4 h-4" />
                        {isRecording ? 'Đang nghe tiếng Hàn...' : '🎙️ Nói qua Mic & Chấm âm tiết'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          commitTurnAndAdvance(
                            matchResult?.passed ? spokenText : activeChoice.ko,
                            matchResult ? `Khớp ${matchResult.score}%` : 'Tự nói xong ✓',
                          )
                        }
                        className="btn-3d px-5 py-3 rounded-2xl bg-[#A8E6CF] hover:bg-[#91DEC1] text-[#564238] text-xs sm:text-sm font-black border-2 border-[#564238] shadow-[0_4px_0_#564238] inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {matchResult?.passed ? 'Đi tiếp lượt sau →' : '✅ Tự nói xong & Đi tiếp'}
                      </button>
                    </div>

                    {/* Phoneme-Aware Syllable Diff Result */}
                    {matchResult && (
                      <div
                        className={`p-4 rounded-2xl border-2 space-y-2 animate-fade ${
                          matchResult.passed
                            ? 'bg-[#D6F5E7] border-[#66BC99]'
                            : 'bg-[#FFF2CC] border-[#FFE08A]'
                        }`}
                      >
                        <div className="text-xs font-black text-[#564238]">
                          {matchResult.feedbackVi}
                        </div>
                        <div className="font-kr text-sm font-bold text-[#564238]">
                          Mic nghe được: &quot;{spokenText}&quot;
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {matchResult.diff.map((cell, idx) => (
                            <span
                              key={idx}
                              title={
                                cell.status === 'matched'
                                  ? 'Đúng âm tiết'
                                  : cell.status === 'substituted'
                                    ? `Lệch thành "${cell.spoken}"`
                                    : cell.status === 'missing'
                                      ? 'Bị thiếu âm tiết này'
                                      : 'Âm tiết thừa'
                              }
                              className={`px-1.5 py-0.5 rounded-lg font-kr font-black text-sm ${
                                cell.status === 'matched'
                                  ? 'bg-emerald-200/80 text-emerald-900'
                                  : cell.status === 'substituted'
                                    ? 'bg-amber-200 text-amber-900'
                                    : cell.status === 'missing'
                                      ? 'bg-rose-200 text-rose-900 line-through'
                                      : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {cell.char}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : (
            /* AI FREE-FORM ROLEPLAY TAB (GEMINI PROXY) */
            <div className="space-y-4">
              {!aiRoleplayEnabled && (
                <div className="p-4 rounded-2xl bg-[#FFF2CC] border-2 border-[#FFE08A] text-xs font-bold text-[#6B4E16] space-y-1">
                  <div className="font-black">✨ Chế độ AI Roleplay tự do (Gemini API)</div>
                  <p>
                    Để trò chuyện tự do với {roleplay.partnerName}, hãy thêm{' '}
                    <code>GEMINI_API_KEY</code> vào tệp <code>.env</code> ở thư mục dự án rồi khởi
                    động lại <code>npm run dev</code>. Trong lúc chưa cấu hình khóa, bạn có thể dùng{' '}
                    <strong>Kịch bản 3 lượt</strong> hoàn toàn miễn phí và offline!
                  </p>
                </div>
              )}

              <div className="space-y-3 p-4 rounded-3xl bg-[#FFFBF7] border-2 border-[#F4E1E6] min-h-[240px] max-h-[380px] overflow-y-auto">
                {aiHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex ${item.role === 'learner' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl space-y-1 ${
                        item.role === 'learner'
                          ? 'bg-[#FFE0EB] border border-[#FFB8D0]'
                          : 'bg-[#DCF0FF] border border-[#A8DAFF]'
                      }`}
                    >
                      <div className="font-kr font-black text-sm sm:text-base text-[#564238]">
                        {item.ko}
                      </div>
                      {item.vi && <div className="text-xs text-[#6E5644]">{item.vi}</div>}
                      {item.feedback && (
                        <div className="text-[11px] font-bold text-[#2F6F55] bg-white/80 px-2.5 py-1 rounded-xl mt-1">
                          💡 Góp ý nhẹ: {item.feedback}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') sendAiRoleplay();
                  }}
                  placeholder={`Trả lời ${roleplay.partnerName} bằng tiếng Hàn...`}
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-white border-2 border-[#F4E1E6] focus:border-[#CBB8FF] outline-none font-kr font-bold text-sm"
                />
                <button
                  type="button"
                  onClick={() => startMicForTarget('', (said) => sendAiRoleplay(said))}
                  className="px-3.5 py-2.5 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] text-[#564238] font-black text-xs inline-flex items-center gap-1"
                  title="Nói tiếng Hàn để gửi AI"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={aiLoading || !aiInput.trim()}
                  onClick={() => sendAiRoleplay()}
                  className="btn-3d px-4 py-2.5 rounded-2xl bg-[#CBB8FF] border-2 border-[#564238] text-[#564238] font-black text-xs shadow-[0_3px_0_#564238] inline-flex items-center gap-1 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" /> {aiLoading ? '...' : 'Gửi'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SMART HANGUL CANVAS */}
      {state.lessonTab === 'write' && <SmartHangulCanvas unit={unit} />}

      {/* TAB 3: DUOLINGO MINI-GAME PRACTICE */}
      {state.lessonTab === 'practice' && (
        <div className="chii-card p-5 sm:p-6 space-y-5">
          {pDone ? (
            <div className="text-center py-6 space-y-4">
              <div className="flex justify-center">
                <Mascot who="usagi" className="w-20 h-20 float-slow" />
              </div>
              <h2 className="text-2xl font-black text-[#564238]">
                🎉 Yaha~! Hoàn thành Bài {unit.code}: {unit.koTitle}!
              </h2>
              <p className="text-sm text-[#6E5644]">
                Bạn vừa nhận +35 XP và đánh dấu hoàn thành trên Lộ trình Vitamin Korean!
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPIdx(0);
                    setPPickedTokens([]);
                    setPSelectedOpt(null);
                    setPFeedback(null);
                    setPDone(false);
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-[#FFF2CC] border-2 border-[#564238] text-xs font-black"
                >
                  Làm lại bài tập
                </button>
                {nextUnit && (
                  <button
                    type="button"
                    onClick={() => setView('lesson', { unitId: nextUnit.id, lessonTab: 'output' })}
                    className="btn-3d px-5 py-2.5 rounded-2xl bg-[#A8E6CF] border-2 border-[#564238] text-[#564238] text-sm font-black shadow-[0_3px_0_#564238] inline-flex items-center gap-1"
                  >
                    Sang Bài {nextUnit.code} <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : activePractice ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 h-3 rounded-full bg-[#FFE0EB] overflow-hidden">
                  <div
                    className="h-full bg-[#A8E6CF] transition-all duration-300"
                    style={{ width: `${Math.round(((pIdx + 1) / practiceItems.length) * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-black text-[#7D6654]">
                  Câu {pIdx + 1}/{practiceItems.length}
                </span>
                {pCombo >= 2 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFF2CC] text-[#9A5B13] text-xs font-black">
                    🔥 Combo ×{pCombo}
                  </span>
                )}
              </div>

              {activePractice.kind === 'builder' && (
                <div className="space-y-4">
                  <div className="text-xs font-black text-[#8E3B5A] uppercase">
                    🧩 Chạm ghép câu tiếng Hàn (không cần gõ bàn phím)
                  </div>
                  <div className="text-lg font-black text-[#564238]">&quot;{activePractice.vi}&quot;</div>

                  {/* Answer tray */}
                  <div className="min-h-[60px] p-3 rounded-2xl bg-[#FFFBF7] border-2 border-dashed border-[#FFB8D0] flex flex-wrap gap-2 items-center">
                    {pPickedTokens.length === 0 ? (
                      <span className="text-xs font-bold text-[#A68B76]">
                        Chạm các khối từ bên dưới theo đúng thứ tự...
                      </span>
                    ) : (
                      pPickedTokens.map((tok, i) => (
                        <button
                          key={`${tok}-${i}`}
                          type="button"
                          disabled={Boolean(pFeedback)}
                          onClick={() =>
                            setPPickedTokens((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="btn-3d px-3.5 py-2 rounded-xl bg-[#FFE0EB] border-2 border-[#564238] font-kr font-black text-sm shadow-[0_2px_0_#564238]"
                        >
                          {tok}
                        </button>
                      ))
                    )}
                  </div>

                  {/* Word Bank */}
                  <div className="flex flex-wrap gap-2">
                    {activePractice.bank.map((tok, i) => {
                      const usedCount = pPickedTokens.filter((t) => t === tok).length;
                      const bankBefore = activePractice.bank
                        .slice(0, i)
                        .filter((t) => t === tok).length;
                      const isUsed = usedCount > bankBefore;
                      return (
                        <button
                          key={`${tok}-${i}`}
                          type="button"
                          disabled={isUsed || Boolean(pFeedback)}
                          onClick={() => {
                            speakKorean(tok, { rate: state.ttsRate });
                            setPPickedTokens((prev) => [...prev, tok]);
                          }}
                          className={`btn-3d px-4 py-2.5 rounded-xl border-2 font-kr font-black text-sm transition ${
                            isUsed
                              ? 'bg-slate-100 border-slate-200 text-slate-300'
                              : 'bg-white border-[#564238] text-[#564238] shadow-[0_3px_0_#564238] hover:bg-[#FFF2CC]'
                          }`}
                        >
                          {tok}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activePractice.kind === 'listen' && (
                <div className="space-y-4 text-center">
                  <div className="text-xs font-black text-[#355C7D] uppercase">
                    🎧 Nghe phát âm &amp; Chọn nghĩa đúng
                  </div>
                  <div className="flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => speakKorean(activePractice.ko, { rate: state.ttsRate })}
                      className="btn-3d w-20 h-20 rounded-3xl bg-[#A8DAFF] border-2 border-[#564238] shadow-[0_4px_0_#564238] flex items-center justify-center text-[#564238]"
                    >
                      <Volume2 className="w-9 h-9" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakKorean(activePractice.ko, { rate: 0.7 })}
                      className="btn-3d px-4 py-3 rounded-2xl bg-[#EAE2FF] border-2 border-[#564238] shadow-[0_4px_0_#564238] text-xs font-black"
                    >
                      🐢 Chậm
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                    {activePractice.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(pFeedback)}
                        onClick={() => setPSelectedOpt(opt)}
                        className={`p-3.5 rounded-2xl border-2 font-bold text-sm transition ${
                          pSelectedOpt === opt
                            ? 'bg-[#FFE0EB] border-[#564238] font-black'
                            : 'bg-white border-[#F4E1E6] hover:border-[#FFB8D0]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activePractice.kind === 'quiz' && (
                <div className="space-y-4">
                  <div className="text-xs font-black text-[#6A4C93] uppercase">
                    ✨ Trắc nghiệm ngữ pháp &amp; từ vựng
                  </div>
                  <div className="font-kr font-black text-base sm:text-lg text-[#564238] whitespace-pre-line">
                    {activePractice.q}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activePractice.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={Boolean(pFeedback)}
                        onClick={() => setPSelectedOpt(oIdx)}
                        className={`text-left p-3.5 rounded-2xl border-2 font-kr font-bold text-sm transition ${
                          pSelectedOpt === oIdx
                            ? 'bg-[#DCF0FF] border-[#564238] font-black'
                            : 'bg-white border-[#F4E1E6] hover:border-[#A8DAFF]'
                        }`}
                      >
                        {oIdx + 1}. {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {pFeedback && (
                <div
                  className={`p-4 rounded-2xl border-2 text-sm font-bold animate-fade ${
                    pFeedback.ok
                      ? 'bg-[#D6F5E7] border-[#66BC99] text-[#2F6F55]'
                      : 'bg-[#FFE0EB] border-[#FFB8D0] text-[#8E3B5A]'
                  }`}
                >
                  {pFeedback.msg}
                </div>
              )}

              <div className="flex justify-end">
                {!pFeedback ? (
                  <button
                    type="button"
                    onClick={handleCheckPractice}
                    disabled={
                      activePractice.kind === 'builder'
                        ? pPickedTokens.length === 0
                        : pSelectedOpt === null
                    }
                    className="btn-3d px-6 py-3 rounded-2xl bg-[#FFB8D0] hover:bg-[#FFA3C2] border-2 border-[#564238] text-[#564238] text-sm font-black shadow-[0_4px_0_#564238] disabled:opacity-50"
                  >
                    Kiểm tra đáp án
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextPractice}
                    className="btn-3d px-6 py-3 rounded-2xl bg-[#A8E6CF] hover:bg-[#91DEC1] border-2 border-[#564238] text-[#564238] text-sm font-black shadow-[0_4px_0_#564238] inline-flex items-center gap-1"
                  >
                    Tiếp tục <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* TAB 4: VOCABULARY & GRAMMAR */}
      {state.lessonTab === 'study' && (
        <div className="space-y-5">
          <div className="chii-card p-5 space-y-4">
            <h2 className="font-black text-lg text-[#564238]">
              📚 Từ vựng trọng tâm ({unit.vocab.length} từ)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {unit.vocab.map((v, i) => {
                const wid = `${unit.id}-v${i}`;
                const mastered = state.masteredWords.includes(wid);
                return (
                  <div
                    key={wid}
                    className={`p-4 rounded-2xl border-2 transition space-y-1.5 ${
                      mastered ? 'bg-[#D6F5E7]/40 border-[#A8E6CF]' : 'bg-[#FFFDFB] border-[#F4E1E6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-kr font-black text-xl text-[#564238]">{v.ko}</span>
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-[#FFF2CC] text-[10px] font-black text-[#6B4E16]">
                          {v.cat}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => speakKorean(v.ko, { rate: state.ttsRate })}
                          className="p-1.5 rounded-xl bg-[#DCF0FF] hover:bg-[#C2E5FF] text-[#355C7D]"
                          title="Nghe chuẩn"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <a
                          href={naverDictUrl(v.ko)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-xl bg-[#D6F5E7] text-[#2F6F55]"
                          title="Tra Từ điển Naver"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-[#8E3B5A]">{v.vi}</div>
                    <PronunciationBadge text={v.ko} compact />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="chii-card p-5 space-y-4">
            <h2 className="font-black text-lg text-[#564238]">
              💡 Ngữ pháp cốt lõi ({unit.grammar.length} điểm)
            </h2>
            <div className="space-y-3.5">
              {unit.grammar.map((g, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[#FFFBF7] border-2 border-[#F4E1E6] space-y-2">
                  <div className="font-kr font-black text-base text-[#6A4C93]">{g.title}</div>
                  <p className="text-xs sm:text-sm font-semibold text-[#564238]">{g.meaning}</p>
                  <div className="p-3 rounded-xl bg-[#EAE2FF]/50 font-kr text-xs sm:text-sm font-bold text-[#4A3728] whitespace-pre-line">
                    {g.form}
                  </div>
                  {g.tip && (
                    <div className="text-xs font-bold text-[#9A5B13] bg-[#FFF2CC] px-3 py-1.5 rounded-xl">
                      💡 Mẹo: {g.tip}
                    </div>
                  )}
                  <div className="space-y-1.5 pt-1">
                    {g.examples.map((ex, eIdx) => (
                      <button
                        key={eIdx}
                        type="button"
                        onClick={() => speakKorean(ex.ko, { rate: state.ttsRate })}
                        className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-[#EEF7FF] border border-[#F4E1E6] flex items-center justify-between gap-2 transition"
                      >
                        <div>
                          <div className="font-kr font-bold text-sm text-[#564238]">{ex.ko}</div>
                          <div className="text-xs text-[#7D6654]">{ex.vi}</div>
                        </div>
                        <Volume2 className="w-4 h-4 text-[#355C7D] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {linkedTopics.length > 0 && (
            <div className="chii-card p-5 space-y-3 border-[#FFB8D0]">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowSuppTopics((v) => !v)}
                  className="text-left flex items-center gap-2 font-black text-base sm:text-lg text-[#564238]"
                >
                  <Sparkles className="w-4 h-4 text-[#D95B87]" />
                  <span>
                    Topic mở rộng bổ trợ cho bài này ({linkedTopics.length} chủ đề)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSuppTopics((v) => !v)}
                  className="px-2.5 py-1 rounded-xl bg-[#FFF2CC] text-xs font-black text-[#6B4E16]"
                >
                  {showSuppTopics ? 'Thu gọn' : 'Mở rộng'}
                </button>
              </div>

              {showSuppTopics && (
                <div className="space-y-3 animate-fade">
                  {linkedTopics.map((tp) => (
                    <div
                      key={tp.id}
                      className="rounded-2xl border-2 border-[#564238]/20 p-4 space-y-3"
                      style={{ backgroundColor: tp.pastel }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-sm sm:text-base font-black text-[#564238]">
                            {tp.emoji} {tp.viTitle}{' '}
                            <span className="font-kr text-xs text-[#8E3B5A]">({tp.koTitle})</span>
                          </div>
                          <div className="text-xs font-bold text-[#6E5644]">
                            +{tp.vocab.length} từ vựng đa nguồn (kèm Hán-Việt) • +{tp.grammar.length} ngữ pháp mở rộng
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openTopic(tp.id)}
                            className="btn-3d px-3 py-1.5 rounded-xl bg-white border-2 border-[#564238] shadow-[0_2px_0_#564238] text-xs font-black text-[#564238]"
                          >
                            🎧 Học &amp; Shadowing →
                          </button>
                          <button
                            type="button"
                            onClick={() => openTopicInSrs(tp.id)}
                            className="btn-3d px-3 py-1.5 rounded-xl bg-[#FFB8D0] border-2 border-[#564238] shadow-[0_2px_0_#564238] text-xs font-black text-[#564238]"
                          >
                            🃏 Thẻ SRS
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {tp.vocab.slice(0, 6).map((tv) => (
                          <button
                            key={tv.id}
                            type="button"
                            onClick={() => speakKorean(tv.ko, { rate: state.ttsRate })}
                            className="text-left p-2.5 rounded-xl bg-white/95 hover:bg-white border border-[#564238]/15 transition"
                          >
                            <div className="font-kr font-black text-sm text-[#564238] flex items-center justify-between gap-1">
                              <span>{tv.ko}</span>
                              <Volume2 className="w-3.5 h-3.5 text-[#355C7D] shrink-0" />
                            </div>
                            <div className="text-[11px] font-bold text-[#8E3B5A] truncate">{tv.vi}</div>
                            {tv.hanjaVi && (
                              <div className="text-[10px] font-black text-[#6B4E16] truncate">
                                Hán-Việt: {tv.hanjaVi}
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: MULTI-VOICE DIALOGUE & CULTURE */}
      {state.lessonTab === 'dialogue' && (
        <div className="space-y-5">
          <div className="chii-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-black text-lg text-[#564238]">💬 Hội thoại mẫu (Giọng Nam / Nữ)</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDialogueVi((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF2CC] text-xs font-black text-[#564238]"
                >
                  {showDialogueVi ? 'Ẩn dịch Việt' : 'Hiện dịch Việt'}
                </button>
                {playingLineIdx === null ? (
                  <button
                    type="button"
                    onClick={() =>
                      playDialogueSequence(
                        unit.dialogue.map((d) => ({
                          text: d.ko,
                          gender: inferVoiceGender(d.speaker),
                        })),
                        state.ttsRate,
                        (idx) => setPlayingLineIdx(idx),
                        () => setPlayingLineIdx(null),
                      )
                    }
                    className="btn-3d px-4 py-1.5 rounded-xl bg-[#A8DAFF] border-2 border-[#564238] text-xs font-black shadow-[0_2px_0_#564238] inline-flex items-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Phát cả bài
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      stopKoreanAudio();
                      setPlayingLineIdx(null);
                    }}
                    className="btn-3d px-4 py-1.5 rounded-xl bg-rose-200 border-2 border-[#564238] text-xs font-black shadow-[0_2px_0_#564238] inline-flex items-center gap-1"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" /> Dừng
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {unit.dialogue.map((line, i) => {
                const gender = inferVoiceGender(line.speaker);
                const isActive = playingLineIdx === i;
                return (
                  <div
                    key={i}
                    className={`p-4 rounded-2xl border-2 transition flex items-start justify-between gap-3 ${
                      isActive
                        ? 'bg-[#FFE0EB] border-[#564238] shadow-sm'
                        : i % 2 === 0
                          ? 'bg-[#EEF7FF]/60 border-[#DCF0FF]'
                          : 'bg-[#FFFBF7] border-[#F4E1E6]'
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="text-[11px] font-black text-[#8E3B5A]">
                        {line.speaker} ({gender === 'male' ? 'Giọng Nam' : 'Giọng Nữ'})
                      </span>
                      <div className="font-kr font-black text-base text-[#564238]">{line.ko}</div>
                      <PronunciationBadge text={line.ko} compact />
                      {showDialogueVi && (
                        <div className="text-xs text-[#6E5644] pt-0.5">{line.vi}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakKorean(line.ko, { rate: state.ttsRate, gender })}
                      className="p-2 rounded-xl bg-white border border-[#F4E1E6] hover:bg-[#DCF0FF] text-[#355C7D] shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {chapter?.culture && (
            <div className="chii-card p-5 bg-gradient-to-br from-[#FFF9EC] to-[#FFF2F7] space-y-2">
              <div className="flex items-center gap-2 text-sm font-black text-[#8E3B5A]">
                <Sparkles className="w-4 h-4" /> Văn hóa Hàn Quốc — {chapter.culture.title}
              </div>
              <p className="text-xs sm:text-sm text-[#564238] leading-relaxed">
                {chapter.culture.body}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
