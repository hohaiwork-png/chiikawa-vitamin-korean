import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Layers, Search, Sparkles, Volume2, X } from 'lucide-react';
import {
  GRAMMAR_COMPARISONS,
  TOPIC_PACKS,
  UNITS,
  getAllCombinedVocab,
  getAllSupplementalGrammar,
} from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { speakKorean } from '../services/audioService';

export const QuickSearchModal: React.FC = () => {
  const {
    state,
    quickSearchOpen,
    setQuickSearchOpen,
    setView,
    openTopic,
  } = useProgress();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'vocab' | 'grammar' | 'topics'>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen(!quickSearchOpen);
      } else if (e.key === 'Escape' && quickSearchOpen) {
        setQuickSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickSearchOpen, setQuickSearchOpen]);

  useEffect(() => {
    if (quickSearchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [quickSearchOpen]);

  const allVocab = useMemo(() => getAllCombinedVocab(), []);
  const allSuppGrammar = useMemo(() => getAllSupplementalGrammar(), []);
  const allCoreGrammar = useMemo(
    () =>
      UNITS.flatMap((u) =>
        u.grammar.map((g, i) => ({
          id: `${u.id}-g${i}`,
          unitId: u.id,
          unitCode: `Q${u.book} • ${u.code}`,
          title: g.title,
          meaning: g.meaning,
        })),
      ),
    [],
  );

  const normalizedQ = query.trim().toLowerCase();

  const vocabHits = useMemo(() => {
    if (filter !== 'all' && filter !== 'vocab') return [];
    if (!normalizedQ) return allVocab.slice(0, 8);
    return allVocab
      .filter((v) => {
        const hay = `${v.ko} ${v.vi} ${v.hanjaVi || ''} ${v.collocation || ''} ${v.topicTitle || ''}`.toLowerCase();
        return hay.includes(normalizedQ);
      })
      .slice(0, 20);
  }, [allVocab, filter, normalizedQ]);

  const grammarHits = useMemo(() => {
    if (filter !== 'all' && filter !== 'grammar') return [];
    const supp = allSuppGrammar
      .filter((g) =>
        !normalizedQ ||
        `${g.title} ${g.meaning} ${g.vietnameseTrap}`.toLowerCase().includes(normalizedQ),
      )
      .slice(0, 8)
      .map((g) => ({
        id: g.id,
        title: g.title,
        meaning: g.meaning,
        badge: g.source,
        onJump: () => {
          openTopic(g.topicId);
          setQuickSearchOpen(false);
        },
      }));
    const core = allCoreGrammar
      .filter((g) =>
        !normalizedQ || `${g.title} ${g.meaning}`.toLowerCase().includes(normalizedQ),
      )
      .slice(0, 6)
      .map((g) => ({
        id: g.id,
        title: g.title,
        meaning: g.meaning,
        badge: g.unitCode,
        onJump: () => {
          setView('lesson', { unitId: g.unitId, lessonTab: 'study' });
          setQuickSearchOpen(false);
        },
      }));
    const cmp = GRAMMAR_COMPARISONS.filter(
      (c) =>
        !normalizedQ ||
        `${c.title} ${c.summaryVi} ${c.tipVi}`.toLowerCase().includes(normalizedQ),
    )
      .slice(0, 4)
      .map((c) => ({
        id: c.id,
        title: `⚡ So sánh: ${c.title}`,
        meaning: c.summaryVi,
        badge: 'Cặp dễ nhầm',
        onJump: () => {
          openTopic(c.topicIds[0] || TOPIC_PACKS[0].id);
          setQuickSearchOpen(false);
        },
      }));
    return [...cmp, ...supp, ...core].slice(0, 12);
  }, [allCoreGrammar, allSuppGrammar, filter, normalizedQ, openTopic, setQuickSearchOpen, setView]);

  const topicHits = useMemo(() => {
    if (filter !== 'all' && filter !== 'topics') return [];
    if (!normalizedQ) return TOPIC_PACKS.slice(0, 6);
    return TOPIC_PACKS.filter((t) =>
      `${t.koTitle} ${t.viTitle} ${t.subtitle}`.toLowerCase().includes(normalizedQ),
    );
  }, [filter, normalizedQ]);

  if (!quickSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#231B17]/60 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 pt-12 sm:pt-16"
      onClick={() => setQuickSearchOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tìm kiếm nhanh từ vựng, Hán-Việt, ngữ pháp và Topic"
        className="chii-card w-full max-w-2xl overflow-hidden animate-fade"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b-2 border-[#F4E1E6]">
          <Search className="w-5 h-5 text-[#D95B87] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm ~690 từ Hàn, nghĩa Việt, gốc Hán-Việt (vd: Giao thông, 약국, -(으)면)..."
            className="flex-1 bg-transparent border-none outline-none text-sm font-bold text-[#564238] placeholder:text-[#9A816E]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-lg hover:bg-[#FFE0EB] text-[#7D6654]"
              aria-label="Xóa từ khóa"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuickSearchOpen(false)}
            className="px-2 py-1 rounded-lg bg-[#FFF2CC] text-[11px] font-black text-[#564238]"
          >
            ESC
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-[#F4E1E6] overflow-x-auto no-scrollbar">
          {[
            { id: 'all' as const, label: '✨ Tất cả' },
            { id: 'vocab' as const, label: `📖 Từ vựng (${allVocab.length})` },
            { id: 'grammar' as const, label: '📐 Ngữ pháp & So sánh' },
            { id: 'topics' as const, label: '🗂️ 15 Chủ đề' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-full text-xs font-black whitespace-nowrap transition ${
                filter === tab.id
                  ? 'bg-[#FFB8D0] text-[#564238] border border-[#564238]'
                  : 'bg-[#FFF7E6] text-[#6E5644] hover:bg-[#FFE0EB]/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {vocabHits.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-[#8C7360] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Từ vựng & Hán-Việt ({vocabHits.length})
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {vocabHits.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-2xl border border-[#F4E1E6] bg-[#FFFDFB] hover:border-[#FFB8D0] transition"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (w.topicId) {
                          openTopic(w.topicId);
                        } else {
                          setView('lesson', { unitId: w.unitId, lessonTab: 'study' });
                        }
                        setQuickSearchOpen(false);
                      }}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-kr font-black text-base text-[#564238]">{w.ko}</span>
                        {w.hanjaVi && (
                          <span className="px-1.5 py-0.5 rounded-md bg-[#FFF2CC] text-[10px] font-black text-[#6B4E16]">
                            Hán-Việt: {w.hanjaVi}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold text-[#6E5644] truncate">{w.vi}</div>
                      <div className="text-[10px] font-bold text-[#8C7360] truncate">{w.unitCode}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakKorean(w.ko, { rate: state.ttsRate })}
                      className="p-2 rounded-xl bg-[#FFE0EB] hover:bg-[#FFB8D0] text-[#564238] shrink-0"
                      title="Nghe phát âm tiếng Hàn"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {grammarHits.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-[#8C7360] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Ngữ pháp & Cặp dễ nhầm ({grammarHits.length})
              </div>
              <div className="space-y-1.5">
                {grammarHits.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={g.onJump}
                    className="w-full text-left p-2.5 rounded-2xl border border-[#F4E1E6] bg-[#FFFDFB] hover:border-[#A8DAFF] transition flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-kr font-black text-sm text-[#564238]">{g.title}</div>
                      <div className="text-xs text-[#6E5644] line-clamp-1">{g.meaning}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#DCF0FF] text-[#355C7D] text-[10px] font-black shrink-0">
                      {g.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {topicHits.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-[#8C7360] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Chủ đề mở rộng ({topicHits.length})
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {topicHits.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      openTopic(t.id);
                      setQuickSearchOpen(false);
                    }}
                    className="text-left p-2.5 rounded-2xl border border-[#F4E1E6] bg-[#FFFDFB] hover:border-[#FFB8D0] transition flex items-center gap-2.5"
                  >
                    <span className="text-2xl">{t.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#564238] truncate">{t.viTitle}</div>
                      <div className="text-[11px] font-bold text-[#8C7360] truncate">
                        {t.koTitle} • {t.vocab.length} từ
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {vocabHits.length === 0 && grammarHits.length === 0 && topicHits.length === 0 && (
            <div className="text-center py-8 text-sm font-bold text-[#8C7360]">
              Không tìm thấy kết quả cho &ldquo;{query}&rdquo; — thử gõ tiếng Hàn, nghĩa Việt hoặc Hán-Việt nhé!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
