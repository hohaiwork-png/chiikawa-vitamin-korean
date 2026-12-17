import React, { useState } from 'react';
import { ExternalLink, Volume2 } from 'lucide-react';
import {
  IRREGULARS,
  LIAISON_EXAMPLES,
  MOUTH_GUIDE,
  PATCHIM_GROUPS,
  PRON_GUIDE_RULES,
  SOUND_DRILLS,
} from '../data/phonetics';
import { analyzeKoreanPron, naverDictUrl } from '../engines/pronunciationEngine';
import { playSfx, speakKorean } from '../services/audioService';
import { useProgress } from '../context/ProgressContext';
import { Mascot } from '../components/Mascot';

type SubTab = 'guide' | 'patchim' | 'irregulars' | 'drill';

const QUICK_SAMPLES = [
  '감사합니다',
  '한국어',
  '읽고',
  '읽다',
  '서울역',
  '한국 요리',
  '같이 가요',
  '할 수 있어요',
  '좋겠어요',
  '회의',
];

export const PhoneticsView: React.FC = () => {
  const { state, addXp } = useProgress();
  const [subTab, setSubTab] = useState<SubTab>('guide');
  const [lookup, setLookup] = useState('서울역에서 한국 요리를 먹고 싶어요');
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillAnswered, setDrillAnswered] = useState<string | null>(null);
  const [drillScore, setDrillScore] = useState(0);

  const analysis = analyzeKoreanPron(lookup);
  const activeDrill = SOUND_DRILLS[drillIdx % SOUND_DRILLS.length];

  const handleDrillChoice = (opt: string) => {
    if (drillAnswered !== null) return;
    setDrillAnswered(opt);
    if (opt === activeDrill.target) {
      setDrillScore((s) => s + 1);
      playSfx('correct', state.soundOn);
      addXp(5);
    } else {
      playSfx('wrong', state.soundOn);
    }
  };

  return (
    <div className="animate-fade space-y-5 pb-20 lg:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#564238]">
            🔊 Phát âm chuẩn từ điển (표준 발음법 v2)
          </h1>
          <p className="text-xs sm:text-sm text-[#7D6654]">
            Xử lý đầy đủ 10 nhóm quy tắc gồm nối âm, patchim kép đặc biệt (읽고/읽다), ㄴ 첨가, ㅢ và từ điển ngoại lệ.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 rounded-2xl bg-white border-2 border-[#F4E1E6]">
          {(
            [
              { id: 'guide', label: '📖 Chuẩn từ điển' },
              { id: 'patchim', label: 'Patchim & Nối âm' },
              { id: 'irregulars', label: '7 Bất quy tắc' },
              { id: 'drill', label: '🎧 Nghe phân biệt' },
            ] as { id: SubTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition ${
                subTab === t.id ? 'bg-[#FFE0EB] text-[#8E3B5A]' : 'text-[#7D6654]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'guide' && (
        <div className="space-y-5">
          {/* Interactive Lookup v2 */}
          <div className="chii-card p-5 sm:p-6 bg-gradient-to-br from-[#FFF8FB] via-white to-[#F4F8FF] space-y-4">
            <div className="flex items-start gap-3">
              <Mascot who="hachiware" className="w-12 h-12" />
              <div>
                <h2 className="font-black text-lg text-[#564238]">
                  Tra phát âm &amp; Tô màu âm tiết biến âm tức thì
                </h2>
                <p className="text-xs sm:text-sm text-[#7A6357]">
                  Nhập bất kỳ từ/câu tiếng Hàn nào — những âm tiết đổi cách đọc sẽ được tô tím pastel kèm tên quy tắc chuẩn!
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                placeholder="Nhập tiếng Hàn (vd: 서울역, 읽고, 감사합니다...)"
                className="flex-1 min-w-[210px] px-4 py-2.5 rounded-2xl bg-white border-2 border-[#F4E1E6] focus:border-[#FFB8D0] outline-none font-kr font-bold text-base text-[#564238]"
              />
              <button
                type="button"
                onClick={() => speakKorean(lookup, { rate: 1.0 })}
                className="btn-3d px-4 py-2.5 rounded-2xl bg-[#A8DAFF] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_3px_0_#564238] inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" /> Nghe 1.0x
              </button>
              <button
                type="button"
                onClick={() => speakKorean(lookup, { rate: 0.7 })}
                className="btn-3d px-3.5 py-2.5 rounded-2xl bg-[#EAE2FF] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_3px_0_#564238]"
              >
                🐢 0.7x
              </button>
              <a
                href={naverDictUrl(lookup)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d px-4 py-2.5 rounded-2xl bg-[#A8E6CF] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_3px_0_#564238] inline-flex items-center gap-1"
              >
                Naver <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Highlighted Syllable Result */}
            <div className="p-4 rounded-2xl bg-white border-2 border-[#EAE2FF] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-extrabold text-[#8C7360]">
                    Cách đọc chuẩn từ điển (di chuột lên âm tiết tô tím để xem quy tắc):
                  </div>
                  <div className="font-kr font-black text-2xl sm:text-3xl text-[#6A4C93] mt-1 flex flex-wrap items-center gap-0.5">
                    <span>[</span>
                    {analysis.segments.map((seg, i) =>
                      seg.pronounced === ' ' ? (
                        <span key={i} className="inline-block w-2.5" aria-hidden="true">
                          {' '}
                        </span>
                      ) : (
                        <span
                          key={i}
                          title={seg.rule ? `${seg.original} → ${seg.pronounced} (${seg.rule})` : undefined}
                          className={
                            seg.changed
                              ? 'px-1 rounded-lg bg-[#EAE2FF] text-[#5B2E91] border-b-2 border-[#9A82DE]'
                              : ''
                          }
                        >
                          {seg.pronounced}
                        </span>
                      ),
                    )}
                    <span>]</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {analysis.rules.length > 0 ? (
                    analysis.rules.map((r) => (
                      <span
                        key={r}
                        className="px-3 py-1 rounded-full bg-[#FFE0EB] text-[#8E3B5A] text-xs font-black"
                      >
                        ✨ {r}
                      </span>
                    ))
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-[#D6F5E7] text-[#2F6F55] text-xs font-black">
                      ✓ Đọc thẳng theo mặt chữ
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#8C7360]">Thử nhanh:</span>
              {QUICK_SAMPLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setLookup(s);
                    speakKorean(s, { rate: state.ttsRate });
                  }}
                  className="px-2.5 py-1 rounded-xl bg-[#FFF2CC] hover:bg-[#FFE08A] text-[#564238] font-kr text-xs font-bold transition"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* 8 Core Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRON_GUIDE_RULES.map((rule) => (
              <div key={rule.title} className="chii-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-black text-base text-[#564238]">{rule.title}</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${rule.pastel} text-[#564238]`}
                  >
                    {rule.badge}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#6E5644] leading-relaxed">{rule.desc}</p>
                <div className="p-2.5 rounded-xl bg-[#FFFBF2] border border-[#F4E1E6] text-xs font-bold text-[#7A5C48]">
                  💡 Mẹo: {rule.tip}
                </div>
                <div className="flex flex-wrap gap-2">
                  {rule.examples.map((ex) => (
                    <button
                      key={ex.ko}
                      type="button"
                      onClick={() => speakKorean(ex.ko, { rate: state.ttsRate })}
                      className={`px-3 py-1.5 rounded-xl border ${rule.pastel} hover:brightness-95 text-left transition`}
                    >
                      <div className="font-kr font-black text-sm text-[#564238]">
                        {ex.ko} <span className="text-[#6A4C93]">{ex.pron}</span>
                      </div>
                      <div className="text-[10px] text-[#7A6357]">{ex.vi} • 🔊</div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Mouth Shape Guide */}
          <div className="chii-card p-5 space-y-4">
            <h2 className="font-black text-lg text-[#564238]">
              👄 Hướng dẫn khẩu hình &amp; Phân biệt âm khó cho người Việt
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {MOUTH_GUIDE.map((m) => (
                <div
                  key={m.group}
                  className="p-4 rounded-2xl bg-[#FFF8FB] border-2 border-[#F4E1E6] space-y-2"
                >
                  <div className="font-kr font-black text-base text-[#8E3B5A]">{m.group}</div>
                  <p className="text-xs text-[#6E5644] leading-relaxed">{m.cue}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.pairs.map((pair) => {
                      const koOnly = pair.split(' ')[0];
                      return (
                        <button
                          key={pair}
                          type="button"
                          onClick={() => speakKorean(koOnly, { rate: 0.72 })}
                          className="px-2.5 py-1 rounded-xl bg-white hover:bg-[#DCF0FF] border border-[#F4E1E6] text-xs font-kr font-bold text-[#564238]"
                        >
                          🔊 {pair}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'patchim' && (
        <div className="space-y-5">
          <div className="chii-card p-5">
            <h2 className="font-black text-lg mb-3">7 Nhóm Patchim (받침)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PATCHIM_GROUPS.map((g) => (
                <div key={g.rep} className="p-3.5 rounded-2xl bg-[#FFF8E8] border border-[#FFE08A]">
                  <div className="flex justify-between mb-2">
                    <span className="font-kr font-black text-lg text-[#8E3B5A]">{g.rep}</span>
                    <span className="font-kr text-xs font-bold px-2 py-0.5 rounded bg-white border border-[#F4E1E6]">
                      {g.letters}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.examples.map((ex) => (
                      <button
                        key={ex.ko}
                        type="button"
                        onClick={() => speakKorean(ex.ko, { rate: state.ttsRate })}
                        className="px-2.5 py-1 rounded-xl bg-white hover:bg-[#FFE0EB] border border-[#F4E1E6] text-xs font-kr font-bold"
                      >
                        {ex.ko} <span className="text-[#7B5EA7]">{ex.p}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="chii-card p-5">
            <h2 className="font-black text-lg mb-3">Quy tắc Nối âm (연음) &amp; Ngoại lệ</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {LIAISON_EXAMPLES.map((it) => (
                <button
                  key={it.ko}
                  type="button"
                  onClick={() => speakKorean(it.ko, { rate: state.ttsRate })}
                  className="text-left p-3.5 rounded-2xl bg-[#EEF7FF] hover:bg-[#DCF0FF] border border-[#A8DAFF] transition"
                >
                  <div className="font-kr font-black text-lg">{it.ko}</div>
                  <div className="font-kr font-bold text-sm text-[#6A4C93]">{it.pron}</div>
                  <div className="text-xs text-[#6E5644] mt-1">{it.vi}</div>
                  <div className="text-[11px] text-[#8C7360]">{it.rule}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'irregulars' && (
        <div className="space-y-4">
          {IRREGULARS.map((ir) => (
            <div key={ir.name} className="chii-card overflow-hidden">
              <div className="px-5 py-3 bg-[#EAE2FF] text-[#564238] border-b-2 border-[#DDD2FF] flex flex-wrap justify-between gap-2">
                <span className="font-kr font-black text-[#5B4485]">
                  {ir.name} ({ir.book})
                </span>
                <span className="text-xs font-bold text-[#6E5644]">{ir.rule}</span>
              </div>
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm font-kr">
                  <thead>
                    <tr className="border-b text-[#8C7360]">
                      <th className="py-1.5">Gốc</th>
                      <th>-아요/어요</th>
                      <th>Khác</th>
                      <th>Ví dụ (Bấm nghe)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4E1E6]">
                    {ir.rows.map((r) => (
                      <tr key={r.base}>
                        <td className="py-2 font-bold">{r.base}</td>
                        <td className="py-2 font-black text-[#8E3B5A]">{r.ayo}</td>
                        <td className="py-2 font-bold text-[#355C7D]">{r.cond}</td>
                        <td className="py-2">
                          <button
                            type="button"
                            onClick={() => speakKorean(r.ex, { rate: state.ttsRate })}
                            className="hover:text-[#8E3B5A] inline-flex items-center gap-1"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-[#355C7D]" /> {r.ex}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-2 p-2 rounded-xl bg-[#FFF8E8] text-xs font-bold">
                  Ngoại lệ: {ir.exceptions}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'drill' && (
        <div className="max-w-lg mx-auto chii-card p-6 text-center space-y-5">
          <div className="flex justify-between text-xs font-black text-[#8C7360]">
            <span>
              Câu {(drillIdx % SOUND_DRILLS.length) + 1}/{SOUND_DRILLS.length}
            </span>
            <span className="text-[#2F6F55]">Đúng: {drillScore}</span>
          </div>
          <h2 className="font-black text-lg text-[#564238]">🎧 Nghe &amp; Chạm đúng từ</h2>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => speakKorean(activeDrill.target, { rate: 1.0 })}
              className="btn-3d w-20 h-20 rounded-3xl bg-[#FFB8D0] text-[#564238] border-2 border-[#564238] shadow-[0_5px_0_#564238] flex items-center justify-center"
            >
              <Volume2 className="w-9 h-9" />
            </button>
            <button
              type="button"
              onClick={() => speakKorean(activeDrill.target, { rate: 0.7 })}
              className="btn-3d px-4 py-3 rounded-2xl bg-[#EAE2FF] text-[#564238] border-2 border-[#564238] shadow-[0_4px_0_#564238] text-xs font-black"
            >
              🐢 Nghe chậm
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {activeDrill.options.map((opt) => {
              let cls = 'border-[#F4E1E6] bg-white hover:bg-[#FFF5F8]';
              if (drillAnswered !== null) {
                if (opt === activeDrill.target) cls = 'border-[#66BC99] bg-[#D6F5E7]';
                else if (opt === drillAnswered) cls = 'border-[#F2A6B8] bg-[#FFE0EB]';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={drillAnswered !== null}
                  onClick={() => handleDrillChoice(opt)}
                  className={`btn-3d py-3.5 rounded-2xl border-2 font-kr font-black text-xl shadow-[0_3px_0_#F4E1E6] ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {drillAnswered !== null && (
            <div className="space-y-3 animate-fade">
              <div
                className={`p-3 rounded-xl text-sm font-bold ${
                  drillAnswered === activeDrill.target
                    ? 'bg-[#D6F5E7] text-[#2F6F55]'
                    : 'bg-[#FFE0EB] text-[#8E3B5A]'
                }`}
              >
                {activeDrill.hint}
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrillIdx((i) => i + 1);
                  setDrillAnswered(null);
                }}
                className="btn-3d px-6 py-2.5 rounded-2xl bg-[#FFE08A] border-2 border-[#564238] text-sm font-black shadow-[0_3px_0_#564238]"
              >
                Câu tiếp →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
