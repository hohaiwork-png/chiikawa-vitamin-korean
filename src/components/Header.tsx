import React, { useState } from 'react';
import {
  Award,
  BookMarked,
  CheckCircle2,
  Cloud,
  Coffee,
  Focus,
  Layers,
  LogIn,
  Map,
  Menu,
  Mic,
  Moon,
  PenTool,
  Search,
  Shield,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ActiveView } from '../types/curriculum';
import { useProgress } from '../context/ProgressContext';
import { Mascot } from './Mascot';

interface HeaderProps {
  onOpenBackup: () => void;
  onOpenHearts: () => void;
  onOpenBadges: () => void;
}

const DESKTOP_NAV: {
  id: ActiveView;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'roadmap', label: 'Lộ trình', icon: Map },
  { id: 'lesson', label: 'Bài học', icon: Mic },
  { id: 'topics', label: 'Kho Topic', icon: BookMarked },
  { id: 'cafe', label: 'Quán & Game', icon: Coffee },
  { id: 'flashcards', label: 'SRS', icon: Layers },
  { id: 'canvas', label: 'Viết', icon: PenTool },
  { id: 'phonetics', label: 'Phát âm', icon: Volume2 },
  { id: 'topik', label: 'TOPIK', icon: Trophy },
];

const MOBILE_PRIMARY: {
  id: ActiveView;
  short: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'roadmap', short: 'Lộ trình', icon: Map },
  { id: 'topics', short: 'Topic', icon: BookMarked },
  { id: 'cafe', short: 'Quán RPG', icon: Coffee },
  { id: 'flashcards', short: 'SRS', icon: Layers },
];

const MOBILE_MORE: {
  id: ActiveView;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'lesson', label: 'Học & Output (Roleplay)', desc: 'Nói chuyện 3 lượt & luyện phản xạ', icon: Mic },
  { id: 'canvas', label: 'Tập viết Hangul', desc: 'Chấm nét viết tay 60fps', icon: PenTool },
  { id: 'phonetics', label: 'Phát âm & Biến âm', desc: '8 quy tắc chuẩn bản xứ', icon: Volume2 },
  { id: 'topik', label: 'Thi thử TOPIK I', desc: '40 câu Đọc & Nghe chấm điểm', icon: Trophy },
];

export const Header: React.FC<HeaderProps> = ({
  onOpenBackup,
  onOpenHearts,
  onOpenBadges,
}) => {
  const {
    state,
    theme,
    focusMode,
    cafeLevel,
    authUser,
    cloudSyncStatus,
    dueSrsCount,
    signInWithGoogle,
    setView,
    toggleTheme,
    toggleFocusMode,
    setQuickSearchOpen,
    toggleTtsRate,
    toggleSound,
  } = useProgress();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (focusMode) {
    return (
      <div className="sticky top-0 z-40 px-3 py-2 flex items-center justify-between max-w-5xl mx-auto w-full">
        <button
          type="button"
          onClick={toggleFocusMode}
          className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#FFE0EB] border-2 border-[#564238] shadow-[0_2px_0_#564238] text-xs font-black text-[#564238]"
        >
          <Focus className="w-3.5 h-3.5" />
          <span>Thoát chế độ Tập trung</span>
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setQuickSearchOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#FFF7E6] border border-[#F4E1E6] text-xs font-black text-[#564238] inline-flex items-center gap-1"
            title="Tìm nhanh từ vựng (⌘K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span>⌘K</span>
          </button>
          <button
            type="button"
            onClick={toggleTtsRate}
            className="px-2.5 py-1.5 rounded-xl bg-[#DCF0FF] border border-[#A8DAFF] text-xs font-black text-[#355C7D]"
          >
            {state.ttsRate < 1 ? '🐢 0.7x' : '🔊 1.0x'}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-[#FFF2CC] border border-[#FFE08A] text-[#564238]"
            aria-label="Đổi giao diện sáng tối"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FFFBF7]/95 backdrop-blur-md border-b-2 border-[#F4E1E6]">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-4 h-16 flex items-center justify-between gap-1.5 overflow-hidden">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => setView('roadmap')}
            className="flex items-center gap-2 text-left group shrink-0"
          >
            <div className="w-9 h-9 rounded-full bg-[#FFE0EB] border-2 border-[#564238] flex items-center justify-center shadow-[0_2px_0_#564238] group-hover:scale-105 transition overflow-hidden">
              <Mascot
                who={state.cafeRpg?.companion || 'chiikawa'}
                outfitId={state.cafeRpg?.equippedOutfit}
                className="w-8 h-8"
              />
            </div>
            <div className="leading-tight hidden sm:block">
              <div className="font-black text-[#564238] text-xs sm:text-sm tracking-tight whitespace-nowrap">
                Chiikawa <span className="text-[#D95B87]">Korean</span>
              </div>
              <div className="text-[10px] font-bold text-[#8C7360] hidden 2xl:block whitespace-nowrap">
                Lv.{cafeLevel.level} • {cafeLevel.tier.viName}
              </div>
            </div>
          </button>

          {/* Desktop Single-Row Navigation */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden xl:flex items-center gap-0.5 bg-[#FFF7E6] p-1 rounded-2xl border-2 border-[#F4E1E6] shrink-0"
          >
            {DESKTOP_NAV.map((item) => {
              const Icon = item.icon;
              const active = state.activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-nav-view={item.id}
                  onClick={() => setView(item.id)}
                  className={`relative px-2 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap transition flex items-center gap-1 ${
                    active
                      ? 'bg-[#FFB8D0] text-[#564238] border border-[#564238] shadow-[0_2px_0_#564238]'
                      : 'text-[#6E5644] hover:bg-[#FFE0EB]/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === 'flashcards' && dueSrsCount > 0 && (
                    <span className="px-1 rounded-full bg-[#564238] text-white text-[9px] font-black">
                      {dueSrsCount > 99 ? '99+' : dueSrsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Cluster (fits cleanly in 1280px) */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Global Quick Search */}
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              data-quick-search-btn="true"
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[#FFF7E6] hover:bg-[#FFE0EB] border border-[#F4E1E6] text-[#564238] text-xs font-extrabold transition"
              title="Tìm nhanh ~690 từ vựng, Hán-Việt, ngữ pháp (⌘K / Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-[#D95B87]" />
              <kbd className="hidden md:inline text-[10px] font-black text-[#8C7360]">⌘K</kbd>
            </button>

            {/* Berry Coins -> Cafe Shop */}
            <button
              type="button"
              onClick={() => setView('cafe')}
              className="flex items-center gap-1 px-2 py-1 rounded-xl bg-[#FFE0EB] hover:bg-[#FFD0E1] border-2 border-[#FFB8D0] text-[#8E3B5A] text-xs font-black transition"
              title="Xu Dâu 🍓 — Nhấn để vào Quán Cà Phê Seoul & Cửa hàng"
            >
              <span>🍓</span>
              <span>{state.cafeRpg?.berryCoins ?? 0}</span>
            </button>

            {/* Streak */}
            <div
              className="hidden sm:flex items-center gap-0.5 px-2 py-1 rounded-xl bg-[#FFF2CC] border-2 border-[#FFE08A] text-[#6B4E16] text-xs font-black"
              title={`Chuỗi ${state.streak} ngày học • Khiên Freeze: ${state.streakFreezes}`}
            >
              <span>🔥</span>
              <span>{state.streak}</span>
              {state.streakFreezes > 0 && (
                <Shield className="w-3 h-3 fill-[#A8DAFF] text-[#355C7D] hidden 2xl:inline" />
              )}
            </div>

            {/* Hearts (visible on wide screens or via mobile menu) */}
            <button
              type="button"
              onClick={onOpenHearts}
              className="hidden 2xl:flex items-center gap-1 px-2 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-600 text-xs font-black transition"
              title="Số tim (nhấn để hồi tim miễn phí)"
            >
              <span>❤️</span>
              <span>{state.hearts}</span>
            </button>

            {/* Theme Toggle (Milk Cream Light <-> Warm Cocoa Dark) */}
            <button
              type="button"
              onClick={toggleTheme}
              data-theme-toggle="true"
              className="p-1.5 rounded-xl bg-[#FFF2CC] hover:bg-[#FFE599] border border-[#FFE08A] text-[#564238] transition"
              title={theme === 'dark' ? 'Chuyển sang giao diện Kem Sữa Sáng' : 'Chuyển sang giao diện Ca-cao Ấm Tối'}
              aria-label="Chuyển đổi giao diện Sáng / Tối"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Focus Mode Toggle */}
            <button
              type="button"
              onClick={toggleFocusMode}
              className="hidden lg:inline-flex p-1.5 rounded-xl bg-[#DCF0FF] hover:bg-[#C2E5FF] border border-[#A8DAFF] text-[#355C7D] transition"
              title="Bật chế độ Tập trung (ẩn thanh điều hướng phụ)"
              aria-label="Chế độ tập trung"
            >
              <Focus className="w-4 h-4" />
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              className="hidden 2xl:inline-flex p-1.5 rounded-xl bg-[#FFF7E6] hover:bg-[#FFE599] border border-[#F4E1E6] text-[#564238] transition"
              title={state.soundOn ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'}
              aria-label="Bật tắt âm thanh"
            >
              {state.soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Google Account Pill */}
            {authUser ? (
              <button
                type="button"
                onClick={onOpenBackup}
                className="flex items-center gap-1 pl-1 pr-2 py-1 rounded-2xl bg-[#D6F5E7] hover:bg-[#BCECD7] border-2 border-[#564238] shadow-[0_2px_0_#564238] text-[#2F6F55] text-xs font-black transition"
                title={`Đã đăng nhập ${authUser.email || ''} • Nhấn để quản lý đồng bộ`}
              >
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={authUser.displayName || 'Google Avatar'}
                    className="w-6 h-6 rounded-full border border-[#564238] object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <Cloud className="w-4 h-4" />
                )}
                <span className="hidden 2xl:inline max-w-[74px] truncate text-[#564238]">
                  {authUser.displayName?.split(' ')[0] || 'Đã lưu'}
                </span>
                {cloudSyncStatus === 'synced' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6F55] shrink-0" />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="btn-3d flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-white hover:bg-[#FFF5F8] border-2 border-[#564238] shadow-[0_2px_0_#564238] text-[#564238] text-xs font-black whitespace-nowrap transition"
                title="Đăng nhập Google để lưu & đồng bộ tiến độ"
              >
                <LogIn className="w-3.5 h-3.5 text-[#D95B87]" />
                <span className="hidden 2xl:inline">Đăng nhập Google</span>
                <span className="2xl:hidden">Google</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Bottom 5-Item Bar + More Drawer */}
      <nav
        aria-label="Điều hướng di động"
        className="mobile-bottom-nav xl:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFBF7]/95 backdrop-blur-md border-t-2 border-[#F4E1E6] px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1 max-w-xl mx-auto">
          {MOBILE_PRIMARY.map((item) => {
            const Icon = item.icon;
            const active = state.activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setView(item.id);
                }}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-black transition ${
                  active ? 'bg-[#FFE0EB] text-[#8E3B5A]' : 'text-[#7D6654]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="truncate">{item.short}</span>
                {item.id === 'flashcards' && dueSrsCount > 0 && (
                  <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-[#D95B87]" />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-black transition ${
              drawerOpen || ['lesson', 'canvas', 'phonetics', 'topik'].includes(state.activeView)
                ? 'bg-[#FFF2CC] text-[#6B4E16]'
                : 'text-[#7D6654]'
            }`}
          >
            {drawerOpen ? <X className="w-4 h-4 mb-0.5" /> : <Menu className="w-4 h-4 mb-0.5" />}
            <span>Thêm</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Drawer */}
      {drawerOpen && (
        <div
          className="xl:hidden fixed inset-0 z-30 bg-[#231B17]/50 backdrop-blur-xs flex items-end pb-16"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="chii-card w-full max-w-xl mx-auto m-3 p-4 space-y-3 animate-fade"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-[#564238]">✨ Công cụ học mở rộng</span>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-[#FFE0EB] text-[11px] font-black text-[#8E3B5A]">
                  ⭐ {state.xp} XP
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenBadges();
                  }}
                  className="px-2 py-0.5 rounded-full bg-[#EAE2FF] text-[11px] font-black text-[#5B4485] inline-flex items-center gap-1"
                >
                  <Award className="w-3 h-3" /> {state.unlockedBadges.length}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MOBILE_MORE.map((m) => {
                const Icon = m.icon;
                const active = state.activeView === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setView(m.id);
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition ${
                      active
                        ? 'bg-[#FFE0EB] border-[#564238]'
                        : 'bg-[#FFFDFB] border-[#F4E1E6] hover:border-[#FFB8D0]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#D95B87] mb-1" />
                    <div className="text-xs font-black text-[#564238]">{m.label}</div>
                    <div className="text-[10px] font-bold text-[#8C7360]">{m.desc}</div>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  toggleTtsRate();
                }}
                className="px-3 py-1.5 rounded-xl bg-[#DCF0FF] text-[#355C7D] text-xs font-black"
              >
                {state.ttsRate < 1 ? '🐢 Đọc chậm 0.7x' : '🔊 Tốc độ chuẩn 1.0x'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  toggleFocusMode();
                }}
                className="px-3 py-1.5 rounded-xl bg-[#D6F5E7] text-[#2F6F55] text-xs font-black"
              >
                🎯 Chế độ Tập trung
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenBackup();
                }}
                className="px-3 py-1.5 rounded-xl bg-[#FFF2CC] text-[#6B4E16] text-xs font-black"
              >
                ☁️ Sao lưu & Đồng bộ
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
