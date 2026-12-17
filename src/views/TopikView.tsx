import React, { useEffect, useState } from 'react';
import { Clock, Headphones, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import type { TopikQuestion } from '../types/curriculum';
import { TOPIK_BANK } from '../data/topik40';
import { useProgress } from '../context/ProgressContext';
import { playDialogueSequence, speakKorean, stopKoreanAudio } from '../services/audioService';
import { Mascot } from '../components/Mascot';

type TopikMode = null | '1' | '2' | 'listening' | 'all';

export const TopikView: React.FC = () => {
  const { state, recordTopikResult, addMistake } = useProgress();
  const [mode, setMode] = useState<TopikMode>(null);
  const [questions, setQuestions] = useState<TopikQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [listenCounts, setListenCounts] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!mode || submitted || secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [mode, submitted, secondsLeft]);

  const startTest = (selected: Exclude<TopikMode, null>) => {
    stopKoreanAudio();
    let pool = TOPIK_BANK;
    if (selected === '1') pool = TOPIK_BANK.filter((q) => q.book === 1);
    else if (selected === '2') pool = TOPIK_BANK.filter((q) => q.book === 2);
    else if (selected === 'listening') pool = TOPIK_BANK.filter((q) => q.section === 'listening');

    // Keep listening questions grouped first like real TOPIK I!
    const listening = pool.filter((q) => q.section === 'listening');
    const reading = pool.filter((q) => q.section === 'reading');
    const ordered = [...listening, ...reading];

    setMode(selected);
    setQuestions(ordered);
    setAnswers({});
    setListenCounts({});
    setSubmitted(false);
    setSecondsLeft(ordered.length * 45);
  };

  const handlePlayListening = (q: TopikQuestion) => {
    const used = listenCounts[q.id] ?? 0;
    if (!submitted && used >= 2) return;
    setListenCounts((prev) => ({ ...prev, [q.id]: used + 1 }));
    if (q.audioDialogue && q.audioDialogue.length > 0) {
      playDialogueSequence(
        q.audioDialogue.map((d) => ({ text: d.text, gender: d.speaker })),
        state.ttsRate,
      );
    } else if (q.audioText) {
      speakKorean(q.audioText, { rate: state.ttsRate });
    }
  };

  const handleSubmit = () => {
    if (!mode || submitted) return;
    stopKoreanAudio();
    setSubmitted(true);
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.ans) {
        correct++;
      } else {
        addMistake({
          source: 'topik',
          prompt: `${q.type}: ${q.q}`,
          correctAnswer: q.options[q.ans],
          userAnswer: answers[q.id] !== undefined ? q.options[answers[q.id]] : 'Chưa chọn',
          explanation: q.exp,
        });
      }
    }
    const percent = Math.round((correct / Math.max(1, questions.length)) * 100);
    recordTopikResult(mode, percent);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!mode) {
    return (
      <div className="animate-fade max-w-4xl mx-auto space-y-5 pb-20 lg:pb-8">
        <div className="chii-card p-7 text-center space-y-2.5 bg-gradient-to-br from-[#FFFDF7] to-[#FFF2F7]">
          <div className="flex justify-center">
            <Mascot who="usagi" className="w-16 h-16 float-slow" />
          </div>
          <h1 className="text-2xl font-black text-[#564238]">
            🏆 Đấu trường Thi thử TOPIK I (40 câu • Nghe + Đọc)
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5644] max-w-xl mx-auto">
            Mô phỏng sát kỳ thi TOPIK I thật: phần Nghe giới hạn tối đa 2 lượt phát mỗi câu, có đồng hồ bấm giờ, xếp hạng Cấp 1 / Cấp 2 và tự lưu câu sai vào Sổ lỗi sai.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => startTest('1')}
            className="btn-3d text-left p-5 rounded-3xl bg-[#FFE0EB] border-2 border-[#564238] shadow-[0_4px_0_#564238] space-y-1.5"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-[#8E3B5A]">20 câu (6 Nghe + 14 Đọc)</span>
              {state.topikBestScores['1'] !== undefined && (
                <span className="px-2 py-0.5 rounded-full bg-white text-[11px] font-black text-[#2F6F55]">
                  Cao nhất: {state.topikBestScores['1']}%
                </span>
              )}
            </div>
            <h2 className="font-black text-lg text-[#564238]">🌸 Đề Sơ cấp 1 (Quyển 1)</h2>
            <p className="text-xs text-[#6E5644]">Tổng hợp Chương 1–5 Quyển 1 + BQT ㅂ, ㄷ</p>
          </button>

          <button
            type="button"
            onClick={() => startTest('2')}
            className="btn-3d text-left p-5 rounded-3xl bg-[#DCF0FF] border-2 border-[#564238] shadow-[0_4px_0_#564238] space-y-1.5"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-[#355C7D]">20 câu (6 Nghe + 14 Đọc)</span>
              {state.topikBestScores['2'] !== undefined && (
                <span className="px-2 py-0.5 rounded-full bg-white text-[11px] font-black text-[#2F6F55]">
                  Cao nhất: {state.topikBestScores['2']}%
                </span>
              )}
            </div>
            <h2 className="font-black text-lg text-[#564238]">☁️ Đề Sơ cấp 2 (Quyển 2)</h2>
            <p className="text-xs text-[#6E5644]">Tổng hợp Quyển 2 + BQT ㄹ, ㅎ, ㅅ, ㅡ, 르</p>
          </button>

          <button
            type="button"
            onClick={() => startTest('listening')}
            className="btn-3d text-left p-5 rounded-3xl bg-[#EAE2FF] border-2 border-[#564238] shadow-[0_4px_0_#564238] space-y-1.5"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-[#5B4485]">12 câu Nghe chuẩn giọng Nam/Nữ</span>
              {state.topikBestScores['listening'] !== undefined && (
                <span className="px-2 py-0.5 rounded-full bg-white text-[11px] font-black text-[#2F6F55]">
                  Cao nhất: {state.topikBestScores['listening']}%
                </span>
              )}
            </div>
            <h2 className="font-black text-lg text-[#564238]">🎧 Chuyên đề Nghe hiểu TOPIK I</h2>
            <p className="text-xs text-[#6E5644]">Luyện phản xạ nghe hội thoại 2 lượt giống thi thật</p>
          </button>

          <button
            type="button"
            onClick={() => startTest('all')}
            className="btn-3d text-left p-5 rounded-3xl bg-[#FFE08A] border-2 border-[#564238] shadow-[0_4px_0_#564238] space-y-1.5"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-[#564238]">40 câu (12 Nghe + 28 Đọc)</span>
              {state.topikBestScores['all'] !== undefined && (
                <span className="px-2 py-0.5 rounded-full bg-white text-[11px] font-black text-[#2F6F55]">
                  Cao nhất: {state.topikBestScores['all']}%
                </span>
              )}
            </div>
            <h2 className="font-black text-lg text-[#564238]">🏆 Đề Tổng hợp TOPIK I Đầy Đủ</h2>
            <p className="text-xs text-[#5C4636]">Kiểm tra toàn diện Sơ cấp 1+2 &amp; Xếp hạng Cấp 1 / Cấp 2</p>
          </button>
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce((acc, q) => acc + (answers[q.id] === q.ans ? 1 : 0), 0);
  const pct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
  const topikGrade = pct >= 70 ? 'Đạt TOPIK I — Cấp 2 🏆' : pct >= 40 ? 'Đạt TOPIK I — Cấp 1 🎖️' : 'Cần ôn thêm Sổ lỗi sai 💪';

  return (
    <div className="animate-fade max-w-3xl mx-auto space-y-4 pb-20 lg:pb-8">
      <div className="chii-card p-4 flex flex-wrap items-center justify-between gap-3 sticky top-20 z-20">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="font-black text-sm sm:text-base text-[#564238]">
            {submitted ? (
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-600" /> {correctCount}/{questions.length} ({pct}%) • {topikGrade}
              </span>
            ) : (
              `Đã chọn: ${answeredCount}/${questions.length}`
            )}
          </div>
          {!submitted && (
            <span className="px-2.5 py-1 rounded-xl bg-[#FFF2CC] text-[#6B4E16] text-xs font-black inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {formatTimer(secondsLeft)}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              stopKoreanAudio();
              setMode(null);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#FFF2CC] text-xs font-black text-[#564238]"
          >
            Đổi đề
          </button>
          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="btn-3d px-4 py-2 rounded-xl bg-[#A8E6CF] border-2 border-[#564238] text-xs font-black shadow-[0_3px_0_#564238]"
            >
              Nộp bài
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startTest(mode)}
              className="btn-3d px-4 py-2 rounded-xl bg-[#FFB8D0] border-2 border-[#564238] text-xs font-black shadow-[0_3px_0_#564238] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Làm lại
            </button>
          )}
        </div>
      </div>

      {questions.map((item, idx) => {
        const chosen = answers[item.id];
        const listensUsed = listenCounts[item.id] ?? 0;
        const canListen = submitted || listensUsed < 2;

        return (
          <div key={item.id} className="chii-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                  item.section === 'listening'
                    ? 'bg-[#EAE2FF] text-[#5B4485]'
                    : 'bg-[#FFE0EB] text-[#8E3B5A]'
                }`}
              >
                Câu {idx + 1} • {item.type} (Q{item.book})
              </span>
              {item.section === 'listening' && (
                <button
                  type="button"
                  disabled={!canListen}
                  onClick={() => handlePlayListening(item)}
                  className="btn-3d px-3.5 py-1.5 rounded-xl bg-[#A8DAFF] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_2px_0_#564238] inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  {submitted
                    ? 'Nghe lại audio'
                    : `Nghe (${2 - listensUsed}/2 lượt)`}
                </button>
              )}
            </div>

            <div className="font-kr font-bold text-sm sm:text-base text-[#564238] whitespace-pre-line">
              {item.q}
            </div>

            {/* Transcript reveal after submitting listening question */}
            {submitted && item.audioDialogue && (
              <div className="p-3 rounded-xl bg-[#EEF7FF] border border-[#A8DAFF] space-y-1 text-xs font-kr">
                <div className="font-black text-[#355C7D] inline-flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" /> Script hội thoại:
                </div>
                {item.audioDialogue.map((line, lIdx) => (
                  <div key={lIdx} className="text-[#564238]">
                    <strong>{line.speaker === 'female' ? '여' : '남'}:</strong> {line.text}
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {item.options.map((opt, oIdx) => {
                let cls = 'border-[#F4E1E6] bg-white hover:border-[#FFB8D0]';
                if (!submitted && chosen === oIdx) {
                  cls = 'border-[#564238] bg-[#FFE0EB] font-black';
                } else if (submitted) {
                  if (oIdx === item.ans) cls = 'border-[#66BC99] bg-[#D6F5E7] font-black';
                  else if (oIdx === chosen) cls = 'border-rose-400 bg-rose-50';
                }
                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: oIdx }))}
                    className={`text-left px-3.5 py-2.5 rounded-xl border-2 text-sm font-kr transition ${cls}`}
                  >
                    {oIdx + 1}. {opt}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div
                className={`p-3 rounded-xl text-xs font-bold ${
                  chosen === item.ans
                    ? 'bg-[#D6F5E7] text-[#2F6F55]'
                    : 'bg-[#FFE0EB] text-[#8E3B5A]'
                }`}
              >
                {chosen === item.ans ? '✓ Chính xác! ' : '✗ Đáp án đúng: ' + item.options[item.ans] + ' — '}
                {item.exp}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
