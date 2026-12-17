import React from 'react';
import {
  Award,
  BookMarked,
  Check,
  Coffee,
  ExternalLink,
  Flame,
  Gift,
  Layers,
  LogIn,
  Mic,
  PenTool,
  Sparkles,
  Swords,
} from 'lucide-react';
import { CHAPTERS, UNITS, getNextRecommendedUnit } from '../data/curriculum';
import { getBossForChapter, getRecipe } from '../data/cafeCatalog';
import { useProgress } from '../context/ProgressContext';
import { CHIIKAWA_BADGES } from '../engines/srsScheduler';
import { Mascot } from '../components/Mascot';

interface RoadmapViewProps {
  onOpenBadges: () => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({ onOpenBadges }) => {
  const {
    state,
    cafeLevel,
    totalVocabCount,
    authUser,
    authNeedsExternalBrowser,
    dueSrsCount,
    unresolvedMistakesCount,
    signInWithGoogle,
    setView,
    setActiveBook,
    openVipBoss,
    claimQuest,
  } = useProgress();

  const nextUnit = getNextRecommendedUnit(state.completedUnits, state.activeBook);
  const chapters = CHAPTERS.filter((c) => c.book === state.activeBook);
  const dailyPct = Math.min(100, Math.round((state.dailyXp / Math.max(1, state.dailyGoal)) * 100));
  const totalDone = state.completedUnits.length;

  return (
    <div className="animate-fade space-y-6 pb-24 xl:pb-8">
      {/* Compact Google Cloud Sign-In Prompt (when signed out) */}
      {!authUser && (
        <div className="p-3.5 sm:px-5 rounded-3xl bg-gradient-to-r from-[#EEF7FF] via-[#FFFBF7] to-[#FFE0EB]/60 border-2 border-[#A8DAFF] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mascot who="hachiware" className="w-9 h-9" />
            <div className="text-xs sm:text-sm font-bold text-[#564238]">
              Đăng nhập <strong>Google</strong> để tự động lưu &amp; đồng bộ tiến độ Quán Cà Phê RPG, SRS, Streak và Canvas giữa các thiết bị!
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="btn-3d px-4 py-2 rounded-2xl bg-white hover:bg-[#FFF5F8] border-2 border-[#564238] shadow-[0_2px_0_#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5 text-[#D95B87]" /> Đăng nhập Google
            </button>
            {authNeedsExternalBrowser && typeof window !== 'undefined' && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] text-xs font-black text-[#564238] inline-flex items-center gap-1"
              >
                Open in Browser to Sign In <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}
      {/* Hero Banner with Seoul Cafe Art */}
      <section className="chii-card overflow-hidden">
        <div className="relative min-h-[215px] sm:min-h-[245px] flex items-end">
          <img
            src="/hero-seoul-cafe.jpg"
            alt="Chiikawa, Hachiware và Usagi học tiếng Hàn tại quán cà phê Seoul"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(35,23,17,0.92) 0%, rgba(35,23,17,0.68) 48%, rgba(35,23,17,0.18) 100%)',
            }}
          />
          <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col md:flex-row md:items-end justify-between gap-4 text-white">
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE0EB] text-[#8E3B5A] text-[11px] font-black shadow-sm">
                <Sparkles className="w-3.5 h-3.5" /> Vitamin Korean 1+2 • v3.0 RPG &amp; 15 Topic Packs
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.65)]">
                Học tiếng Hàn &amp; Mở Quán Cà Phê Seoul cùng Chiikawa
              </h1>
              <p className="text-xs sm:text-sm text-[#FFF6EE] font-semibold leading-relaxed [text-shadow:0_1px_6px_rgba(0,0,0,0.75)]">
                {totalVocabCount} từ vựng đa nguồn kèm Hán-Việt • 15 Topic &amp; Shadowing • 5 Minigame RPG &amp; 10 Thực khách VIP
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setView('lesson', { unitId: nextUnit.id, lessonTab: 'output' })}
                className="btn-3d px-4 py-2.5 rounded-2xl bg-[#FFB8D0] hover:bg-[#FFA3C2] text-[#564238] text-xs sm:text-sm font-black border-2 border-[#564238] shadow-[0_4px_0_#564238] inline-flex items-center gap-1.5"
              >
                <Mic className="w-4 h-4" /> Học tiếp: Bài {nextUnit.code}
              </button>
              <button
                type="button"
                onClick={() => setView('topics')}
                className="btn-3d px-3.5 py-2.5 rounded-2xl bg-[#DCF0FF] hover:bg-[#C2E5FF] text-[#564238] text-xs sm:text-sm font-black border-2 border-[#564238] shadow-[0_4px_0_#564238] inline-flex items-center gap-1.5"
              >
                <BookMarked className="w-4 h-4" /> 15 Topic
              </button>
              <button
                type="button"
                onClick={() => setView('cafe')}
                className="btn-3d px-3.5 py-2.5 rounded-2xl bg-[#FFE08A] hover:bg-[#FFD76B] text-[#564238] text-xs sm:text-sm font-black border-2 border-[#564238] shadow-[0_4px_0_#564238] inline-flex items-center gap-1.5"
              >
                <Coffee className="w-4 h-4" /> Quán &amp; Game
              </button>
              <button
                type="button"
                onClick={() => setView('canvas', { unitId: nextUnit.id })}
                className="btn-3d px-3.5 py-2.5 rounded-2xl bg-[#D6F5E7] hover:bg-[#BCECD7] text-[#564238] text-xs sm:text-sm font-black border-2 border-[#564238] shadow-[0_4px_0_#564238] inline-flex items-center gap-1.5"
              >
                <PenTool className="w-4 h-4" /> Viết tay
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Mini Seoul Cafe RPG Status Card */}
      <section className="rounded-3xl bg-gradient-to-r from-[#FFF2CC] via-[#FFF9F2] to-[#FFE0EB] border-2 border-[#564238] shadow-[0_4px_0_#564238] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#564238] flex items-center justify-center shrink-0">
            <Mascot
              who={state.cafeRpg?.companion || 'chiikawa'}
              mood="happy"
              outfitId={state.cafeRpg?.equippedOutfit}
              className="w-11 h-11"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-[#564238] text-white text-[10px] font-black">
                Lv.{cafeLevel.level} • {cafeLevel.tier.badge}
              </span>
              <span className="text-xs font-black text-[#D95B87]">
                🍓 {state.cafeRpg?.berryCoins ?? 0} Xu Dâu
              </span>
              <span className="text-xs font-black text-[#2F6F55]">
                📖 {state.cafeRpg?.unlockedRecipes?.length ?? 2}/12 Công thức
              </span>
            </div>
            <div className="text-sm sm:text-base font-black text-[#564238] mt-0.5">
              ☕ {cafeLevel.tier.viName}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setView('cafe')}
            className="btn-3d px-4 py-2 rounded-2xl bg-[#FFB8D0] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238]"
          >
            ☕ Vào Quán &amp; 5 Minigame →
          </button>
        </div>
      </section>

      {/* Daily 15-Min Habit Strip: Daily XP + 3 Quests + SRS Quick Jump */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Daily Goal & Streak */}
        <div className="chii-card p-5 space-y-3 bg-gradient-to-br from-[#FFFDF7] to-[#FFF2F7]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mascot who="chiikawa" className="w-10 h-10" />
              <div>
                <div className="text-xs font-black text-[#8E3B5A]">Mục tiêu 15 phút/ngày</div>
                <div className="font-black text-base text-[#564238]">
                  {state.dailyXp} / {state.dailyGoal} XP hôm nay
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1 text-xs font-black text-[#9A5B13]">
                <Flame className="w-4 h-4 fill-[#FFB84D] text-[#E07A1F]" /> {state.streak} ngày
              </div>
              <div className="text-[10px] font-bold text-[#8C7360]">
                {totalDone}/30 bài xong
              </div>
            </div>
          </div>

          <div className="w-full h-3.5 rounded-full bg-[#FFE0EB] overflow-hidden border border-[#F4C2D4]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FF9EC0] to-[#A8E6CF] transition-all duration-500"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
          <p className="text-xs font-semibold text-[#6E5644]">
            {dailyPct >= 100
              ? '🎉 Yaha~! Đạt mục tiêu hôm nay rồi! Chiikawa tự hào về cậu lắm!'
              : `Thêm ${state.dailyGoal - state.dailyXp} XP nữa để giữ vững ngọn lửa Streak!`}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setView('flashcards')}
              className="flex-1 btn-3d px-3 py-2 rounded-xl bg-[#EAE2FF] hover:bg-[#DDD2FF] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_2px_0_#564238] inline-flex items-center justify-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5" /> Ôn SRS ({dueSrsCount})
            </button>
            <button
              type="button"
              onClick={onOpenBadges}
              className="btn-3d px-3 py-2 rounded-xl bg-[#FFF2CC] hover:bg-[#FFE599] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_2px_0_#564238] inline-flex items-center gap-1"
            >
              <Award className="w-3.5 h-3.5" /> {state.unlockedBadges.length}/{CHIIKAWA_BADGES.length}
            </button>
          </div>
        </div>

        {/* 3 Daily Quests */}
        <div className="lg:col-span-2 chii-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mascot who="usagi" className="w-9 h-9" />
              <div>
                <h2 className="font-black text-base text-[#564238]">🎯 3 Nhiệm vụ ngày của bạn</h2>
                <p className="text-[11px] font-semibold text-[#7D6654]">
                  Hoàn thành đều đặn 15 phút mỗi ngày: Nói Roleplay → Viết Canvas → Ôn thẻ SRS
                </p>
              </div>
            </div>
            {unresolvedMistakesCount > 0 && (
              <button
                type="button"
                onClick={() => setView('flashcards')}
                className="px-3 py-1 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-black"
              >
                📝 {unresolvedMistakesCount} câu sai cần ôn
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {state.dailyQuests.map((q) => {
              const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
              const ready = q.progress >= q.target && !q.claimed;
              return (
                <div
                  key={q.id}
                  className={`p-3 rounded-2xl border-2 flex flex-col justify-between gap-2 ${
                    q.claimed
                      ? 'bg-[#D6F5E7]/60 border-[#A8E6CF]'
                      : ready
                        ? 'bg-[#FFF2CC] border-[#FFE08A]'
                        : 'bg-[#FFFBF7] border-[#F4E1E6]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-black text-xs text-[#564238]">{q.title}</span>
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-white text-[#8E3B5A]">
                        +{q.rewardXp} XP
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6E5644] mt-0.5 leading-snug">{q.description}</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-black text-[#7D6654]">
                      <span>Tiến độ</span>
                      <span>
                        {q.progress}/{q.target}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white overflow-hidden border border-[#F4E1E6]">
                      <div
                        className="h-full rounded-full bg-[#FFB8D0] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {ready && (
                      <button
                        type="button"
                        onClick={() => claimQuest(q.id)}
                        className="w-full btn-3d py-1.5 rounded-xl bg-[#A8E6CF] border-2 border-[#564238] text-[#564238] text-[11px] font-black shadow-[0_2px_0_#564238] inline-flex items-center justify-center gap-1"
                      >
                        <Gift className="w-3.5 h-3.5" /> Nhận +{q.rewardXp} XP
                      </button>
                    )}
                    {q.claimed && (
                      <div className="text-center text-[11px] font-black text-[#2F6F55]">
                        ✓ Đã nhận thưởng
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Book Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1.5 rounded-2xl bg-white border-2 border-[#F4E1E6] shadow-xs">
          <button
            type="button"
            onClick={() => setActiveBook(1)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition ${
              state.activeBook === 1
                ? 'bg-[#FFB8D0] text-[#564238] border-2 border-[#564238] shadow-[0_2px_0_#564238]'
                : 'text-[#7D6654] hover:bg-[#FFF5F8]'
            }`}
          >
            🌸 Quyển 1 — Sơ cấp 1 (15 bài)
          </button>
          <button
            type="button"
            onClick={() => setActiveBook(2)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition ${
              state.activeBook === 2
                ? 'bg-[#A8DAFF] text-[#564238] border-2 border-[#564238] shadow-[0_2px_0_#564238]'
                : 'text-[#7D6654] hover:bg-[#EEF7FF]'
            }`}
          >
            ☁️ Quyển 2 — Sơ cấp 2 (15 bài)
          </button>
        </div>

        <div className="text-xs font-extrabold text-[#7D6654]">
          Hoàn thành Quyển {state.activeBook}:{' '}
          <span className="text-[#564238]">
            {state.completedUnits.filter((id) => id.startsWith(`${state.activeBook}-`)).length}/15 bài
          </span>
        </div>
      </div>

      {/* Winding 3D Duolingo-style Chapter Path */}
      <div className="space-y-6">
        {chapters.map((ch) => {
          const chUnits = UNITS.filter((u) => u.chapterId === ch.id);
          return (
            <section key={ch.id} className="chii-card overflow-hidden">
              {/* Chapter Header */}
              <div className={`p-5 bg-gradient-to-r ${ch.color} border-b-2 border-[#F4E1E6] flex flex-wrap items-center justify-between gap-3`}>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/85 text-[#564238] text-[11px] font-black">
                      Chương {ch.num} • {ch.badge}
                    </span>
                  </div>
                  <h2 className="font-black text-lg sm:text-xl text-[#564238] mt-1">
                    <span className="font-kr">{ch.ko}</span> — {ch.vi}
                  </h2>
                  <p className="text-xs text-[#6E5644] mt-0.5">{ch.desc}</p>
                </div>
                <Mascot
                  who={ch.num % 3 === 1 ? 'chiikawa' : ch.num % 3 === 2 ? 'hachiware' : 'usagi'}
                  className="w-12 h-12 float-slow"
                />
              </div>

              {/* Winding Path Nodes */}
              <div className="p-5 sm:p-6 space-y-4">
                {chUnits.map((u, idx) => {
                  const isDone = state.completedUnits.includes(u.id);
                  const isRoleplayed = state.roleplayCompletedUnits.includes(u.id);
                  const isCurrent = u.id === nextUnit.id;
                  const alignClass =
                    idx === 0 ? 'sm:ml-0' : idx === 1 ? 'sm:ml-10' : 'sm:ml-4';

                  return (
                    <div
                      key={u.id}
                      className={`flex flex-col sm:flex-row sm:items-center gap-3.5 p-4 rounded-3xl border-2 transition ${alignClass} ${
                        isDone
                          ? 'bg-[#D6F5E7]/45 border-[#A8E6CF]'
                          : isCurrent
                            ? 'bg-[#FFF5F8] border-[#FFB8D0] shadow-sm'
                            : 'bg-[#FFFDFB] border-[#F4E1E6] hover:border-[#FFB8D0]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setView('lesson', { unitId: u.id, lessonTab: 'output' })}
                        className={`node-3d w-14 h-14 rounded-2xl border-2 border-[#564238] flex flex-col items-center justify-center shrink-0 font-black text-[#564238] ${
                          isDone ? 'bg-[#A8E6CF]' : ch.nodeBg
                        } ${isCurrent ? 'pulse-ring' : ''}`}
                        style={{ boxShadow: `0 4px 0 ${isDone ? '#56A987' : ch.nodeShadow}` }}
                        title={`Mở Bài ${u.code}`}
                      >
                        {isDone ? (
                          <Check className="w-6 h-6 stroke-[3]" />
                        ) : (
                          <>
                            <span className="text-[10px] leading-none">Bài</span>
                            <span className="text-sm leading-tight">{u.code}</span>
                          </>
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-kr font-black text-base text-[#564238]">
                            {u.koTitle}
                          </span>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFB8D0] text-[#564238] text-[10px] font-black">
                              Đề xuất tiếp theo
                            </span>
                          )}
                          {isRoleplayed && (
                            <span className="px-2 py-0.5 rounded-full bg-[#DCF0FF] text-[#355C7D] text-[10px] font-black">
                              🎙️ Roleplay ✓
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-bold text-[#6E5644] mt-0.5">{u.viTitle}</div>
                        <div className="text-[11px] text-[#8C7360] mt-1 line-clamp-1">
                          📍 {u.output.scene}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setView('lesson', { unitId: u.id, lessonTab: 'output' })}
                          className="btn-3d px-3.5 py-2 rounded-xl bg-[#FFB8D0] hover:bg-[#FFA3C2] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_2px_0_#564238]"
                        >
                          🎙️ Học &amp; Nói
                        </button>
                        <button
                          type="button"
                          onClick={() => setView('lesson', { unitId: u.id, lessonTab: 'write' })}
                          className="px-3 py-2 rounded-xl bg-[#FFF2CC] hover:bg-[#FFE599] border border-[#FFE08A] text-[#564238] text-xs font-black"
                        >
                          ✍️ Viết
                        </button>
                      </div>
                    </div>
                  );
                })}
                {(() => {
                  const boss = getBossForChapter(ch.id);
                  if (!boss) return null;
                  const defeated = (state.cafeRpg?.defeatedBosses || []).includes(boss.id);
                  const recipe = getRecipe(boss.unlockRecipeId);
                  return (
                    <div
                      className={`mt-2 p-3.5 rounded-3xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        defeated
                          ? 'bg-[#D6F5E7]/50 border-[#69C9A0]'
                          : 'bg-gradient-to-r from-[#FFE0EB] to-[#FFF2CC] border-[#564238]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-white border-2 border-[#564238] flex items-center justify-center text-xl shrink-0">
                          {boss.emoji}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#8E3B5A] flex items-center gap-1">
                            <Swords className="w-3.5 h-3.5" />
                            <span>
                              Thực khách VIP Chương {ch.num}: {boss.nameVi}
                            </span>
                          </div>
                          <div className="text-[11px] font-bold text-[#6E5644] truncate">
                            {defeated
                              ? `✓ Đã chinh phục! Công thức ${recipe?.emoji || ''} ${recipe?.viName || ''} đang sinh lời 🍓`
                              : `Thắng trận để mở khóa ${recipe?.emoji || ''} ${recipe?.viName || ''} & +${boss.rewardCoins} 🍓`}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openVipBoss(boss.id)}
                        className={`btn-3d px-4 py-2 rounded-2xl border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] shrink-0 ${
                          defeated ? 'bg-white' : 'bg-[#FFB8D0]'
                        }`}
                      >
                        ⚔️ {defeated ? 'Tái đấu VIP' : 'Thử thách Boss VIP'}
                      </button>
                    </div>
                  );
                })()}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
