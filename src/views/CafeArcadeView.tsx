import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Coffee,
  Gamepad2,
  Lock,
  ShoppingBag,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import type { MascotId } from '../types/curriculum';
import {
  CAFE_RECIPES,
  CAFE_SHOP_ITEMS,
  CAFE_TIERS,
  VIP_BOSSES,
} from '../data/cafeCatalog';
import { computeCoinMultiplier } from '../engines/cafeRpgEngine';
import { useProgress } from '../context/ProgressContext';
import { Mascot } from '../components/Mascot';
import { SeoulCafeScene } from '../components/SeoulCafeScene';
import { CafeRushGame } from '../components/minigames/CafeRushGame';
import { HangulRainGame } from '../components/minigames/HangulRainGame';
import { MemoryFlipGame } from '../components/minigames/MemoryFlipGame';
import { SpeedBlitzGame } from '../components/minigames/SpeedBlitzGame';
import { VipBossBattle } from '../components/minigames/VipBossBattle';

type CafeTab = 'my-cafe' | 'arcade' | 'shop' | 'recipes';
type ActiveMinigame = null | 'cafe-rush' | 'hangul-rain' | 'memory-flip' | 'speed-blitz';

export const CafeArcadeView: React.FC = () => {
  const {
    state,
    cafeLevel,
    ownerStats,
    activeBossId,
    setActiveBossId,
    buyCafeItem,
    toggleEquipCafeItem,
    setCafeCompanion,
  } = useProgress();

  const [tab, setTab] = useState<CafeTab>('my-cafe');
  const [activeGame, setActiveGame] = useState<ActiveMinigame>(null);
  const [shopCat, setShopCat] = useState<'decor' | 'outfit' | 'powerup'>('decor');

  const activeBoss = useMemo(
    () => (activeBossId ? VIP_BOSSES.find((b) => b.id === activeBossId) || null : null),
    [activeBossId],
  );

  useEffect(() => {
    if (activeBossId) {
      setTab('arcade');
    }
  }, [activeBossId]);

  const coinInfo = useMemo(() => computeCoinMultiplier(state.cafeRpg), [state.cafeRpg]);

  // If playing a VIP Boss battle
  if (activeBoss) {
    return (
      <div className="max-w-3xl mx-auto pb-24 xl:pb-8">
        <VipBossBattle boss={activeBoss} onExit={() => setActiveBossId(null)} />
      </div>
    );
  }

  // If playing one of the 4 Arcade Minigames
  if (activeGame) {
    return (
      <div className="max-w-3xl mx-auto pb-24 xl:pb-8">
        {activeGame === 'cafe-rush' && <CafeRushGame onExit={() => setActiveGame(null)} />}
        {activeGame === 'hangul-rain' && <HangulRainGame onExit={() => setActiveGame(null)} />}
        {activeGame === 'memory-flip' && <MemoryFlipGame onExit={() => setActiveGame(null)} />}
        {activeGame === 'speed-blitz' && <SpeedBlitzGame onExit={() => setActiveGame(null)} />}
      </div>
    );
  }

  return (
    <div className="animate-fade space-y-5 pb-24 xl:pb-8">
      {/* Top Café RPG Status Bar */}
      <div className="rounded-3xl bg-gradient-to-r from-[#FFE0EB] via-[#FFF6E5] to-[#D6F5E7] border-2 border-[#564238] shadow-[0_5px_0_#564238] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-[#564238] text-white text-[11px] font-black">
              Lv.{cafeLevel.level} • {cafeLevel.tier.badge}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-[#2F6F55] text-[11px] font-black">
              +{coinInfo.recipeBonusPct}% 🍓 từ Công thức
            </span>
            {coinInfo.doubleActive && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFE08A] text-[#6B4E16] text-[11px] font-black">
                🍀 x2 Xu Dâu ({coinInfo.doubleMinutesLeft} phút)
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#564238]">
            ☕ {cafeLevel.tier.viName}
          </h1>
          <p className="text-xs sm:text-sm font-bold text-[#6E5644]">{cafeLevel.tier.desc}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-4 py-2.5 rounded-2xl bg-white border-2 border-[#564238] shadow-[0_3px_0_#564238] text-center">
            <div className="text-[10px] font-black text-[#8C7360] uppercase">Ví Xu Dâu</div>
            <div className="text-xl font-black text-[#D95B87]">
              🍓 {state.cafeRpg.berryCoins}
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-white border-2 border-[#564238] shadow-[0_3px_0_#564238] min-w-[150px]">
            <div className="flex items-center justify-between text-[10px] font-black text-[#8C7360]">
              <span>LÊN CẤP {Math.min(30, cafeLevel.level + 1)}</span>
              <span>{cafeLevel.progressPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#FFF2CC] overflow-hidden mt-1.5">
              <div
                className="h-full bg-[#FF9BB8] transition-all duration-300"
                style={{ width: `${cafeLevel.progressPct}%` }}
              />
            </div>
            <div className="text-[10px] font-bold text-[#6E5644] mt-1">
              {cafeLevel.xpInLevel}/{cafeLevel.xpForNextLevel} XP
            </div>
          </div>
        </div>
      </div>

      {/* 4 Sub-Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {[
          { id: 'my-cafe' as const, label: 'Quán Của Tôi', icon: Coffee },
          { id: 'arcade' as const, label: '5 Minigame & 10 Boss', icon: Gamepad2 },
          { id: 'shop' as const, label: 'Cửa Hàng 🍓', icon: ShoppingBag },
          { id: 'recipes' as const, label: `Sổ Công Thức (${state.cafeRpg.unlockedRecipes.length}/12)`, icon: BookOpen },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`btn-3d px-4 py-2.5 rounded-2xl border-2 text-xs font-black inline-flex items-center gap-1.5 transition ${
                active
                  ? 'bg-[#FFB8D0] text-[#564238] border-[#564238] shadow-[0_3px_0_#564238]'
                  : 'bg-[#FFFDFB] border-[#F4E1E6] text-[#6E5644] hover:border-[#FFB8D0]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MY CAFE SVG + 4 OWNER STATS + COMPANION PICKER */}
      {tab === 'my-cafe' && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <SeoulCafeScene
              rpg={state.cafeRpg}
              tier={cafeLevel.tier}
              level={cafeLevel.level}
              ttsRate={state.ttsRate}
            />

            {/* 5 Cafe Tiers Roadmap */}
            <div className="chii-card p-4 space-y-3">
              <div className="text-xs font-black text-[#564238] uppercase tracking-wide">
                🏡 Lộ trình nâng cấp Quán Cà Phê Seoul (Lv.1 → Lv.30)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {CAFE_TIERS.map((tr) => {
                  const unlocked = cafeLevel.level >= tr.minLevel;
                  const current = cafeLevel.tier.tier === tr.tier;
                  return (
                    <div
                      key={tr.tier}
                      className={`p-2.5 rounded-2xl border-2 text-center space-y-1 ${
                        current
                          ? 'bg-[#FFE0EB] border-[#564238]'
                          : unlocked
                            ? 'bg-[#D6F5E7]/60 border-[#69C9A0]'
                            : 'bg-[#FFFDFB] border-[#F4E1E6] opacity-60'
                      }`}
                    >
                      <div className="text-xs font-black text-[#564238]">{tr.badge}</div>
                      <div className="text-[11px] font-black text-[#564238] leading-tight">
                        {tr.viName}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: 4 RPG Stats + Companion Switcher */}
          <div className="space-y-4">
            <div className="chii-card p-4 space-y-3">
              <div className="text-sm font-black text-[#564238] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#D95B87]" /> 4 Chỉ số Chủ Quán
              </div>
              {[
                { label: '🗣️ Giao tiếp (Speaking)', val: ownerStats.speaking, color: '#FF9BB8' },
                { label: '✍️ Nét chữ (Writing)', val: ownerStats.writing, color: '#85C7FF' },
                { label: '📖 Từ vựng (Vocab)', val: ownerStats.vocab, color: '#69C9A0' },
                { label: '📐 Ngữ pháp (Grammar)', val: ownerStats.grammar, color: '#F3B443' },
              ].map((s) => (
                <div key={s.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-black text-[#564238]">
                    <span>{s.label}</span>
                    <span>{s.val}/100</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#FFF2CC] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${s.val}%`, backgroundColor: s.color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="chii-card p-4 space-y-3">
              <div className="text-sm font-black text-[#564238]">🐾 Chọn Bạn Đồng Hành Đứng Quầy</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'chiikawa', label: 'Chiikawa', bg: '#FFE0EB' },
                    { id: 'hachiware', label: 'Hachiware', bg: '#DCF0FF' },
                    { id: 'usagi', label: 'Usagi', bg: '#FFF2CC' },
                  ] as { id: MascotId; label: string; bg: string }[]
                ).map((m) => {
                  const selected = state.cafeRpg.companion === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCafeCompanion(m.id)}
                      className={`p-2.5 rounded-2xl border-2 flex flex-col items-center gap-1 transition ${
                        selected
                          ? 'border-[#564238] shadow-[0_3px_0_#564238]'
                          : 'border-[#F4E1E6] opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: m.bg }}
                    >
                      <Mascot who={m.id} outfitId={selected ? state.cafeRpg.equippedOutfit : undefined} className="w-11 h-11" />
                      <span className="text-[11px] font-black text-[#564238]">{m.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setTab('arcade')}
                className="btn-3d w-full py-2.5 rounded-2xl bg-[#A8E6CF] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238]"
              >
                🎮 Chơi Minigame kiếm 🍓 Xu Dâu ngay!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 5 MINIGAMES & 10 VIP BOSSES */}
      {tab === 'arcade' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-base sm:text-lg font-black text-[#564238] flex items-center gap-1.5">
              <Gamepad2 className="w-5 h-5 text-[#D95B87]" /> 4 Minigame Chạm 1 Tay (Kiếm XP &amp; 🍓 Xu Dâu)
            </h2>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {[
                {
                  id: 'cafe-rush' as const,
                  emoji: '🍜',
                  title: 'Phục Vụ Quán Nhanh (Café Rush)',
                  desc: 'Ghép nhanh câu tiếng Hàn đúng trật tự trước khi khách hết kiên nhẫn!',
                  pastel: '#FFE0EB',
                  best: state.cafeRpg.minigameBestScores?.['cafe-rush'] ?? 0,
                },
                {
                  id: 'hangul-rain' as const,
                  emoji: '🌧️',
                  title: 'Hứng Mưa Hangul',
                  desc: 'Hứng đúng bong bóng từ Hàn rơi theo nghĩa Việt & gợi ý Hán-Việt.',
                  pastel: '#DCF0FF',
                  best: state.cafeRpg.minigameBestScores?.['hangul-rain'] ?? 0,
                },
                {
                  id: 'memory-flip' as const,
                  emoji: '🃏',
                  title: 'Lật Thẻ Nhớ Đôi (4×3)',
                  desc: 'Ghép cặp Hàn ↔ Việt kèm giọng đọc bản xứ khi lật từng thẻ.',
                  pastel: '#D6F5E7',
                  best: state.cafeRpg.minigameBestScores?.['memory-flip'] ?? 0,
                },
                {
                  id: 'speed-blitz' as const,
                  emoji: '⚡',
                  title: 'Siêu Tốc Phát Âm & Tiểu Từ 60s',
                  desc: 'Trả lời liên hoàn trong 60 giây — đạt Combo Fever x3 cực đã!',
                  pastel: '#FFF2CC',
                  best: state.cafeRpg.minigameBestScores?.['speed-blitz'] ?? 0,
                },
              ].map((g) => (
                <div
                  key={g.id}
                  className="rounded-3xl border-2 border-[#564238] shadow-[0_4px_0_#564238] p-4 flex flex-col justify-between gap-3"
                  style={{ backgroundColor: g.pastel }}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{g.emoji}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-[11px] font-black text-[#564238] inline-flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-[#D95B87]" /> Kỷ lục: {g.best}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-[#564238]">{g.title}</h3>
                    <p className="text-xs font-bold text-[#6E5644]">{g.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGame(g.id)}
                    className="btn-3d w-full py-2.5 rounded-2xl bg-white border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238]"
                  >
                    ▶ Chơi ngay!
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 5th Minigame: 10 Chapter VIP Bosses */}
          <div className="space-y-3">
            <h2 className="text-base sm:text-lg font-black text-[#564238] flex items-center gap-1.5">
              <Swords className="w-5 h-5 text-[#D95B87]" /> Đấu Thực Khách VIP (10 Boss Chương — Mở khóa 10 Công thức Hàn)
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {VIP_BOSSES.map((boss) => {
                const defeated = state.cafeRpg.defeatedBosses.includes(boss.id);
                const recipe = CAFE_RECIPES.find((r) => r.id === boss.unlockRecipeId);
                return (
                  <div
                    key={boss.id}
                    className={`chii-card p-4 flex flex-col justify-between gap-3 ${
                      defeated ? 'border-[#69C9A0]' : ''
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-[#FFF2CC] text-[10px] font-black text-[#6B4E16]">
                          Quyển {boss.book} • Chương {boss.chapterId}
                        </span>
                        {defeated ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#D6F5E7] text-[10px] font-black text-[#2F6F55] inline-flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" /> Đã thắng
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFE0EB] text-[10px] font-black text-[#8E3B5A]">
                            +{boss.rewardCoins} 🍓
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Mascot who={boss.mascot} className="w-11 h-11 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-black text-[#564238] truncate">
                            {boss.emoji} {boss.nameVi}
                          </div>
                          <div className="text-[11px] font-bold text-[#8C7360] truncate">{boss.titleVi}</div>
                        </div>
                      </div>
                      {recipe && (
                        <div className="text-[11px] font-black text-[#2F6F55] bg-[#D6F5E7]/60 px-2.5 py-1 rounded-xl">
                          🎁 Thưởng công thức: {recipe.emoji} {recipe.viName}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveBossId(boss.id)}
                      className={`btn-3d w-full py-2 rounded-2xl border-2 border-[#564238] shadow-[0_3px_0_#564238] text-xs font-black text-[#564238] ${
                        defeated ? 'bg-[#FFF7E6]' : 'bg-[#FFB8D0]'
                      }`}
                    >
                      ⚔️ {defeated ? 'Tái đấu kiếm thêm 🍓' : 'Thách đấu VIP Boss!'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CAFE SHOP (DECOR, OUTFITS, POWER-UPS) */}
      {tab === 'shop' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: 'decor' as const, label: '🛋️ Nội thất Quán (8)' },
              { id: 'outfit' as const, label: '🎀 Trang phục Mascot (8)' },
              { id: 'powerup' as const, label: '✨ Vật phẩm Hỗ trợ (4)' },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setShopCat(c.id)}
                className={`px-3.5 py-2 rounded-2xl border-2 text-xs font-black transition ${
                  shopCat === c.id
                    ? 'bg-[#564238] text-white border-[#564238]'
                    : 'bg-[#FFFDFB] text-[#564238] border-[#F4E1E6]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {CAFE_SHOP_ITEMS.filter((i) => i.category === shopCat).map((item) => {
              const owned = state.cafeRpg.ownedItems.includes(item.id);
              const equipped =
                item.category === 'outfit'
                  ? state.cafeRpg.equippedOutfit === item.id
                  : state.cafeRpg.equippedDecor.includes(item.id);
              const canAfford = state.cafeRpg.berryCoins >= item.price;

              return (
                <div key={item.id} className="chii-card p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{item.emoji}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFE0EB] text-[#8E3B5A] text-xs font-black">
                        🍓 {item.price}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-black text-[#564238]">{item.nameVi}</div>
                      <div className="font-kr text-[11px] font-bold text-[#D95B87]">{item.nameKo}</div>
                      <p className="text-xs text-[#7D6654] mt-1">{item.desc}</p>
                    </div>
                  </div>

                  {item.category !== 'powerup' && owned ? (
                    <button
                      type="button"
                      onClick={() => toggleEquipCafeItem(item.id)}
                      className={`btn-3d w-full py-2 rounded-2xl border-2 border-[#564238] shadow-[0_2px_0_#564238] text-xs font-black ${
                        equipped
                          ? 'bg-[#D6F5E7] text-[#2F6F55]'
                          : 'bg-[#FFF7E6] text-[#564238]'
                      }`}
                    >
                      {equipped ? '✓ Đang trang bị (Bấm tháo)' : '✨ Trang bị ngay'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => buyCafeItem(item.id)}
                      className={`btn-3d w-full py-2 rounded-2xl border-2 border-[#564238] shadow-[0_2px_0_#564238] text-xs font-black ${
                        canAfford
                          ? 'bg-[#FFB8D0] text-[#564238]'
                          : 'bg-[#FFFDFB] text-[#8C7360] opacity-75'
                      }`}
                    >
                      {canAfford ? `Mua với ${item.price} 🍓` : `Cần thêm ${item.price - state.cafeRpg.berryCoins} 🍓`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: 12 KOREAN RECIPES BOOK */}
      {tab === 'recipes' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {CAFE_RECIPES.map((rec) => {
            const unlocked = state.cafeRpg.unlockedRecipes.includes(rec.id);
            return (
              <div
                key={rec.id}
                className={`chii-card p-4 space-y-2.5 ${
                  unlocked ? 'border-[#69C9A0]' : 'opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-3xl">{rec.emoji}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                      unlocked
                        ? 'bg-[#D6F5E7] text-[#2F6F55]'
                        : 'bg-[#FFF7E6] text-[#8C7360] inline-flex items-center gap-1'
                    }`}
                  >
                    {unlocked ? (
                      `+${rec.bonusPct}% 🍓 Vĩnh viễn`
                    ) : (
                      <>
                        <Lock className="w-3 h-3" /> Chưa mở khóa
                      </>
                    )}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-black text-[#564238]">{rec.viName}</div>
                  <div className="font-kr text-xs font-extrabold text-[#D95B87]">{rec.koName}</div>
                  <p className="text-xs text-[#7D6654] mt-1">{rec.desc}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {rec.ingredientsKo.map((ing) => (
                    <span
                      key={ing}
                      className="px-2 py-0.5 rounded-lg bg-[#FFF2CC] font-kr text-[11px] font-black text-[#6B4E16]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
