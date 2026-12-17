import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Layers,
  Scale,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { VocabSource } from '../types/curriculum';
import {
  GRAMMAR_COMPARISONS,
  GRAMMAR_DRILLS,
  TOPIC_PACKS,
  getComparisonsForTopic,
  getDrillsForTopic,
  getUnit,
} from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { naverDictUrl } from '../engines/pronunciationEngine';
import { speakKorean } from '../services/audioService';
import { Mascot } from '../components/Mascot';
import { PronunciationBadge } from '../components/PronunciationBadge';
import { ShadowingPlayer } from '../components/ShadowingPlayer';
import { GrammarWorkshop } from '../components/GrammarWorkshop';

type HubTopTab = 'topics' | 'comparisons' | 'workshop';
type TopicDetailTab = 'vocab' | 'grammar' | 'workshop';

const SOURCES: ('ALL' | VocabSource)[] = ['ALL', 'Vitamin Korean', 'TOPIK I', 'Sejong', 'TTMIK'];

export const TopicsHubView: React.FC = () => {
  const {
    state,
    selectedTopicId,
    setSelectedTopicId,
    setView,
    openTopicInSrs,
    markGrammarMastered,
    reviewSrsCard,
    showToast,
  } = useProgress();

  const [hubTab, setHubTab] = useState<HubTopTab>('topics');
  const [bookFilter, setBookFilter] = useState<'all' | 1 | 2>('all');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | VocabSource>('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [detailTab, setDetailTab] = useState<TopicDetailTab>('vocab');

  const activeTopic = useMemo(
    () => (selectedTopicId ? TOPIC_PACKS.find((t) => t.id === selectedTopicId) || null : null),
    [selectedTopicId],
  );

  const filteredTopics = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return TOPIC_PACKS.filter((t) => {
      if (bookFilter !== 'all' && t.book !== bookFilter) return false;
      if (!q) return true;
      const inMeta = `${t.koTitle} ${t.viTitle} ${t.subtitle}`.toLowerCase().includes(q);
      const inVocab = t.vocab.some((v) =>
        `${v.ko} ${v.vi} ${v.hanjaVi || ''}`.toLowerCase().includes(q),
      );
      return inMeta || inVocab;
    });
  }, [bookFilter, searchQ]);

  const totalTopicVocab = useMemo(
    () => TOPIC_PACKS.reduce((sum, t) => sum + t.vocab.length, 0),
    [],
  );
  const totalSuppGrammar = useMemo(
    () => TOPIC_PACKS.reduce((sum, t) => sum + t.grammar.length, 0),
    [],
  );

  // ==========================
  // TOPIC DETAIL WORKSPACE
  // ==========================
  if (activeTopic) {
    const topicVocab = activeTopic.vocab.filter((v) => {
      if (sourceFilter !== 'ALL' && v.source !== sourceFilter) return false;
      const q = searchQ.trim().toLowerCase();
      if (!q) return true;
      return `${v.ko} ${v.vi} ${v.hanjaVi || ''} ${v.collocation}`.toLowerCase().includes(q);
    });
    const topicComparisons = getComparisonsForTopic(activeTopic.id);
    const topicDrills = getDrillsForTopic(activeTopic.id);
    const masteredInTopic = activeTopic.vocab.filter((v) =>
      state.masteredWords.includes(v.id),
    ).length;

    return (
      <div className="animate-fade space-y-5 pb-24 xl:pb-8">
        {/* Back + Topic Header */}
        <div
          className="rounded-3xl border-2 border-[#564238] shadow-[0_5px_0_#564238] p-5 space-y-4"
          style={{ backgroundColor: activeTopic.pastel }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedTopicId(null);
                setSourceFilter('ALL');
                setSearchQ('');
              }}
              className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#564238] shadow-[0_2px_0_#564238] text-xs font-black text-[#564238]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Tất cả 15 Topic
            </button>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-black text-[#564238]">
                Quyển {activeTopic.book}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-black text-[#2F6F55]">
                ✓ Đã thuộc {masteredInTopic}/{activeTopic.vocab.length} từ
              </span>
              <button
                type="button"
                onClick={() => openTopicInSrs(activeTopic.id)}
                className="btn-3d inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFB8D0] border border-[#564238] text-[11px] font-black text-[#564238]"
              >
                <Layers className="w-3.5 h-3.5" /> Luyện thẻ SRS Topic này
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Mascot
              who={activeTopic.mascot}
              mood="proud"
              outfitId={state.cafeRpg?.equippedOutfit}
              className="w-16 h-16 hidden sm:block"
            />
            <div className="space-y-1 flex-1 min-w-0">
              <div className="text-2xl sm:text-3xl font-black text-[#564238] flex items-center gap-2 flex-wrap">
                <span>{activeTopic.emoji}</span>
                <span>{activeTopic.viTitle}</span>
              </div>
              <div className="font-kr text-sm font-black text-[#8E3B5A]">{activeTopic.koTitle}</div>
              <p className="text-xs sm:text-sm font-bold text-[#6E5644]">{activeTopic.subtitle}</p>
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[11px] font-black text-[#6E5644]">Gắn với bài học chính:</span>
                {activeTopic.linkedUnitIds.map((uid) => {
                  const u = getUnit(uid);
                  return (
                    <button
                      key={uid}
                      type="button"
                      onClick={() => setView('lesson', { unitId: uid, lessonTab: 'study' })}
                      className="px-2.5 py-0.5 rounded-full bg-white hover:bg-[#FFF2CC] border border-[#564238]/40 text-[11px] font-black text-[#564238] transition"
                    >
                      📖 Q{u.book} {u.code}: {u.viTitle}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3 Sub-tabs inside Topic */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {[
              { id: 'vocab' as const, label: `📖 Từ vựng & Shadowing (${activeTopic.vocab.length})` },
              {
                id: 'grammar' as const,
                label: `📐 Ngữ pháp & So sánh (${activeTopic.grammar.length + topicComparisons.length})`,
              },
              { id: 'workshop' as const, label: `🛠️ Xưởng bài tập (${topicDrills.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDetailTab(tab.id)}
                className={`btn-3d px-3.5 py-2 rounded-2xl border-2 text-xs font-black transition ${
                  detailTab === tab.id
                    ? 'bg-[#564238] text-white border-[#564238]'
                    : 'bg-white/90 text-[#564238] border-[#564238]/30 hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: VOCAB + SHADOWING */}
        {detailTab === 'vocab' && (
          <div className="space-y-4">
            <ShadowingPlayer items={topicVocab} topicTitle={activeTopic.viTitle} />

            {/* Filter by Source + Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                {SOURCES.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSourceFilter(src)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-black transition ${
                      sourceFilter === src
                        ? 'bg-[#FFB8D0] text-[#564238] border border-[#564238]'
                        : 'bg-[#FFF7E6] text-[#6E5644] hover:bg-[#FFE0EB]'
                    }`}
                  >
                    {src === 'ALL' ? 'Tất cả nguồn' : src}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8C7360] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Lọc theo Hàn / Việt / Hán-Việt..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border-2 border-[#F4E1E6] text-xs font-bold w-full sm:w-64"
                />
              </div>
            </div>

            {/* Rich Vocab Grid */}
            <div className="grid md:grid-cols-2 gap-3">
              {topicVocab.map((w) => {
                const isMastered = state.masteredWords.includes(w.id);
                return (
                  <div
                    key={w.id}
                    className="chii-card p-4 space-y-2.5 hover:border-[#FFB8D0] transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-kr text-xl font-black text-[#564238]">{w.ko}</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#DCF0FF] text-[#355C7D] text-[10px] font-black">
                            {w.pos}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#FFF7E6] text-[#8C7360] text-[10px] font-extrabold">
                            {w.source}
                          </span>
                        </div>
                        <div className="text-sm font-black text-[#D95B87]">{w.vi}</div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {w.hanjaVi && (
                            <span className="px-2 py-0.5 rounded-lg bg-[#FFF2CC] text-[#6B4E16] text-[11px] font-black">
                              📜 Hán-Việt: {w.hanjaVi}
                            </span>
                          )}
                          {w.synonym && (
                            <span className="px-2 py-0.5 rounded-lg bg-[#D6F5E7] text-[#2F6F55] text-[10px] font-bold">
                              ≈ {w.synonym}
                            </span>
                          )}
                          {w.antonym && (
                            <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-bold">
                              ≠ {w.antonym}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakKorean(w.ko, { rate: state.ttsRate })}
                          className="p-2 rounded-xl bg-[#FFE0EB] hover:bg-[#FFB8D0] text-[#564238]"
                          title="Nghe phát âm"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            reviewSrsCard(w.id, isMastered ? 3 : 4);
                            showToast(
                              isMastered
                                ? `✅ Đã ôn lại "${w.ko}" trong SRS (+5 XP)`
                                : `⭐ Đã đánh dấu thuộc "${w.ko}" (+5 XP & 🍓)`,
                            );
                          }}
                          className={`p-2 rounded-xl border transition ${
                            isMastered
                              ? 'bg-[#D6F5E7] border-[#2F6F55] text-[#2F6F55]'
                              : 'bg-[#FFFDFB] border-[#F4E1E6] text-[#8C7360] hover:border-[#2F6F55]'
                          }`}
                          title={isMastered ? 'Đã thuộc từ này' : 'Đánh dấu đã thuộc & lưu SRS'}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <PronunciationBadge text={w.ko} />

                    {/* Collocation + Example */}
                    <div className="rounded-2xl bg-[#FFFDFB] border border-[#F4E1E6] p-3 space-y-1.5 text-xs">
                      <div className="font-bold text-[#6E5644]">
                        🔗 Cụm hay dùng:{' '}
                        <button
                          type="button"
                          onClick={() => speakKorean(w.collocation, { rate: state.ttsRate })}
                          className="font-kr font-black text-[#564238] underline decoration-dotted hover:text-[#D95B87]"
                        >
                          {w.collocation}
                        </button>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-kr font-bold text-[#564238]">{w.example.ko}</div>
                          <div className="text-[#8C7360]">{w.example.vi}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakKorean(w.example.ko, { rate: state.ttsRate })}
                          className="p-1.5 rounded-lg bg-[#DCF0FF] text-[#355C7D] shrink-0"
                          title="Nghe câu ví dụ"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="pt-0.5 flex justify-end">
                        <a
                          href={naverDictUrl(w.ko)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-black text-[#355C7D] hover:underline inline-flex items-center gap-0.5"
                        >
                          Từ điển Naver <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: SUPPLEMENTAL GRAMMAR + CONFUSING PAIRS */}
        {detailTab === 'grammar' && (
          <div className="space-y-4">
            {activeTopic.grammar.map((gr) => {
              const mastered = (state.masteredGrammar || []).includes(gr.id);
              return (
                <div key={gr.id} className="chii-card p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-kr text-lg font-black text-[#564238]">{gr.title}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#DCF0FF] text-[#355C7D] text-[10px] font-black">
                          {gr.source} • {gr.level}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#6E5644] mt-1">{gr.meaning}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        markGrammarMastered(gr.id);
                        showToast(`✅ Đã nắm chắc mẫu "${gr.title}"! +10 XP & 🍓`);
                      }}
                      className={`btn-3d px-3 py-1.5 rounded-xl border-2 text-xs font-black inline-flex items-center gap-1 ${
                        mastered
                          ? 'bg-[#D6F5E7] border-[#2F6F55] text-[#2F6F55]'
                          : 'bg-[#FFF2CC] border-[#564238] text-[#564238] shadow-[0_2px_0_#564238]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {mastered ? 'Đã nắm chắc' : 'Đánh dấu đã hiểu (+10 XP)'}
                    </button>
                  </div>

                  {/* Conjugation Table */}
                  <div className="overflow-x-auto rounded-2xl border border-[#F4E1E6]">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#FFF7E6] text-[#6E5644] font-black">
                        <tr>
                          <th className="px-3 py-2">Trường hợp</th>
                          <th className="px-3 py-2">Công thức</th>
                          <th className="px-3 py-2">Ví dụ chia</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4E1E6]">
                        {gr.conjugationRows.map((row, rIdx) => (
                          <tr key={rIdx} className="bg-[#FFFDFB]">
                            <td className="px-3 py-2 font-bold text-[#564238]">{row.condition}</td>
                            <td className="px-3 py-2 font-kr font-black text-[#D95B87]">{row.rule}</td>
                            <td className="px-3 py-2 font-kr text-[#564238]">{row.sample}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Vietnamese Learner Trap */}
                  <div className="rounded-2xl bg-[#FFF2CC]/75 border border-[#FFE08A] p-3 text-xs font-bold text-[#6B4E16]">
                    ⚠️ <span className="font-black">Bẫy người Việt hay nhầm:</span> {gr.vietnameseTrap}
                  </div>

                  {/* Examples */}
                  <div className="space-y-2">
                    {gr.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FFFDFB] border border-[#F4E1E6]"
                      >
                        <div>
                          <div className="font-kr text-sm font-black text-[#564238]">{ex.ko}</div>
                          <div className="text-xs text-[#7D6654]">{ex.vi}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakKorean(ex.ko, { rate: state.ttsRate })}
                          className="p-2 rounded-xl bg-[#FFE0EB] text-[#564238] shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {topicComparisons.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-base font-black text-[#564238] flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-[#D95B87]" /> Cặp ngữ pháp dễ nhầm trong Topic này
                </h3>
                {topicComparisons.map((cmp) => (
                  <div key={cmp.id} className="chii-card p-5 space-y-3 border-[#FFB8D0]">
                    <div className="font-kr text-lg font-black text-[#D95B87]">⚡ {cmp.title}</div>
                    <p className="text-xs sm:text-sm font-bold text-[#564238]">{cmp.summaryVi}</p>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-[#DCF0FF]/55 border border-[#A8DAFF] p-3 space-y-1">
                        <div className="font-kr text-xs font-black text-[#355C7D]">{cmp.leftForm}</div>
                        <div className="text-xs text-[#564238]">{cmp.leftUsage}</div>
                        <div className="font-kr text-xs font-bold text-[#564238] pt-1">
                          “{cmp.compareExamples.leftKo}”
                        </div>
                        <div className="text-[11px] text-[#6E5644]">{cmp.compareExamples.leftVi}</div>
                      </div>
                      <div className="rounded-2xl bg-[#FFE0EB]/60 border border-[#FFB8D0] p-3 space-y-1">
                        <div className="font-kr text-xs font-black text-[#8E3B5A]">{cmp.rightForm}</div>
                        <div className="text-xs text-[#564238]">{cmp.rightUsage}</div>
                        <div className="font-kr text-xs font-bold text-[#564238] pt-1">
                          “{cmp.compareExamples.rightKo}”
                        </div>
                        <div className="text-[11px] text-[#6E5644]">{cmp.compareExamples.rightVi}</div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#D6F5E7] p-2.5 text-xs font-black text-[#2F6F55]">
                      💡 {cmp.tipVi}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GRAMMAR WORKSHOP FOR THIS TOPIC */}
        {detailTab === 'workshop' && (
          <GrammarWorkshop
            drills={topicDrills.length > 0 ? topicDrills : GRAMMAR_DRILLS.slice(0, 8)}
            title={`🛠️ Luyện chia đuôi & tiểu từ — ${activeTopic.viTitle}`}
          />
        )}
      </div>
    );
  }

  // ==========================
  // TOPICS HUB LANDING
  // ==========================
  return (
    <div className="animate-fade space-y-5 pb-24 xl:pb-8">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FFE0EB] via-[#FFF6E5] to-[#DCF0FF] border-2 border-[#564238] shadow-[0_5px_0_#564238] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-[11px] font-black text-[#8E3B5A]">
            <Sparkles className="w-3.5 h-3.5" /> 4 Nguồn chuẩn: Vitamin Korean • TOPIK I • Sejong • TTMIK
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#564238]">
            📚 Kho 15 Topic Từ vựng &amp; Ngữ pháp mở rộng
          </h1>
          <p className="text-xs sm:text-sm font-bold text-[#6E5644] max-w-2xl">
            Bổ sung <strong>+{totalTopicVocab} từ vựng giàu ngữ cảnh</strong> (kèm gốc Hán-Việt, cụm hay dùng, câu ví dụ &amp; Shadowing),{' '}
            <strong>+{totalSuppGrammar} mẫu ngữ pháp</strong>, <strong>15 cặp dễ nhầm</strong> và{' '}
            <strong>{GRAMMAR_DRILLS.length} bài tập Workshop</strong>.
          </p>
        </div>
        <Mascot
          who="hachiware"
          mood="cheer"
          outfitId={state.cafeRpg?.equippedOutfit}
          className="w-20 h-20 self-end sm:self-center"
        />
      </div>

      {/* Top Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'topics' as const, label: '🗂️ 15 Chủ đề (Topic Packs)' },
            { id: 'comparisons' as const, label: `⚡ 15 Cặp ngữ pháp dễ nhầm` },
            { id: 'workshop' as const, label: `🛠️ Xưởng bài tập tổng hợp (${GRAMMAR_DRILLS.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setHubTab(t.id)}
              className={`btn-3d px-3.5 py-2 rounded-2xl border-2 text-xs font-black transition ${
                hubTab === t.id
                  ? 'bg-[#FFB8D0] text-[#564238] border-[#564238] shadow-[0_3px_0_#564238]'
                  : 'bg-[#FFFDFB] border-[#F4E1E6] text-[#6E5644] hover:border-[#FFB8D0]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {hubTab === 'topics' && (
          <div className="flex items-center gap-2 flex-wrap">
            {(['all', 1, 2] as const).map((b) => (
              <button
                key={String(b)}
                type="button"
                onClick={() => setBookFilter(b)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border transition ${
                  bookFilter === b
                    ? 'bg-[#564238] text-white border-[#564238]'
                    : 'bg-[#FFF7E6] text-[#6E5644] border-[#F4E1E6]'
                }`}
              >
                {b === 'all' ? 'Cả 2 quyển' : `Quyển ${b}`}
              </button>
            ))}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8C7360] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Tìm Topic / Hán-Việt..."
                className="pl-8 pr-3 py-1.5 rounded-xl border-2 border-[#F4E1E6] text-xs font-bold w-48"
              />
            </div>
          </div>
        )}
      </div>

      {/* HUB TAB 1: 15 TOPIC CARDS */}
      {hubTab === 'topics' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic) => {
            const masteredCount = topic.vocab.filter((v) => state.masteredWords.includes(v.id)).length;
            const pct = Math.round((masteredCount / Math.max(1, topic.vocab.length)) * 100);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setSelectedTopicId(topic.id);
                  setDetailTab('vocab');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="chii-card text-left p-4 hover:border-[#564238] hover:-translate-y-0.5 transition flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-11 h-11 rounded-2xl border-2 border-[#564238] flex items-center justify-center text-2xl shadow-[0_2px_0_#564238]"
                      style={{ backgroundColor: topic.pastel }}
                    >
                      {topic.emoji}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF7E6] text-[10px] font-black text-[#6E5644]">
                        Quyển {topic.book}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFE0EB] text-[10px] font-black text-[#8E3B5A]">
                        {topic.vocab.length} từ
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm sm:text-base font-black text-[#564238] leading-snug">
                      {topic.viTitle}
                    </div>
                    <div className="font-kr text-xs font-extrabold text-[#D95B87]">{topic.koTitle}</div>
                    <p className="text-xs text-[#7D6654] mt-1 line-clamp-2">{topic.subtitle}</p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-black text-[#8C7360]">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3 h-3" /> +{topic.grammar.length} ngữ pháp
                    </span>
                    <span className="text-[#2F6F55]">
                      {masteredCount}/{topic.vocab.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#FFF2CC] overflow-hidden">
                    <div
                      className="h-full bg-[#69C9A0] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* HUB TAB 2: 15 CONFUSING GRAMMAR COMPARISONS */}
      {hubTab === 'comparisons' && (
        <div className="grid lg:grid-cols-2 gap-4">
          {GRAMMAR_COMPARISONS.map((cmp) => (
            <div key={cmp.id} className="chii-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-kr text-lg font-black text-[#D95B87]">⚡ {cmp.title}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopicId(cmp.topicIds[0] || TOPIC_PACKS[0].id);
                    setDetailTab('grammar');
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#FFF7E6] hover:bg-[#FFE0EB] text-[10px] font-black text-[#564238]"
                >
                  Xem Topic →
                </button>
              </div>
              <p className="text-xs font-bold text-[#564238] leading-relaxed">{cmp.summaryVi}</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#DCF0FF]/60 border border-[#A8DAFF] p-3 space-y-1">
                  <div className="font-kr text-xs font-black text-[#355C7D]">{cmp.leftForm}</div>
                  <div className="text-[11px] text-[#564238]">{cmp.leftUsage}</div>
                  <button
                    type="button"
                    onClick={() => speakKorean(cmp.compareExamples.leftKo, { rate: state.ttsRate })}
                    className="text-left font-kr text-xs font-black text-[#564238] hover:text-[#D95B87] pt-1 block"
                  >
                    🔊 {cmp.compareExamples.leftKo}
                  </button>
                  <div className="text-[11px] text-[#6E5644]">{cmp.compareExamples.leftVi}</div>
                </div>
                <div className="rounded-2xl bg-[#FFE0EB]/60 border border-[#FFB8D0] p-3 space-y-1">
                  <div className="font-kr text-xs font-black text-[#8E3B5A]">{cmp.rightForm}</div>
                  <div className="text-[11px] text-[#564238]">{cmp.rightUsage}</div>
                  <button
                    type="button"
                    onClick={() => speakKorean(cmp.compareExamples.rightKo, { rate: state.ttsRate })}
                    className="text-left font-kr text-xs font-black text-[#564238] hover:text-[#D95B87] pt-1 block"
                  >
                    🔊 {cmp.compareExamples.rightKo}
                  </button>
                  <div className="text-[11px] text-[#6E5644]">{cmp.compareExamples.rightVi}</div>
                </div>
              </div>
              <div className="rounded-xl bg-[#D6F5E7] p-2.5 text-xs font-black text-[#2F6F55]">
                💡 {cmp.tipVi}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* HUB TAB 3: FULL 60-DRILL GRAMMAR WORKSHOP */}
      {hubTab === 'workshop' && (
        <GrammarWorkshop
          drills={GRAMMAR_DRILLS}
          title="🛠️ Xưởng Luyện 60 Câu Chia Đuôi, Tiểu Từ & Cặp Dễ Nhầm"
        />
      )}
    </div>
  );
};
