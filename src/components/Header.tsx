import React from 'react';
import {
  Award,
  CheckCircle2,
  Cloud,
  Layers,
  LogIn,
  Map,
  Mic,
  PenTool,
  Shield,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ActiveView } from '../types/curriculum';
import { useProgress } from '../context/ProgressContext';
import { Mascot } from './Mascot';

interface HeaderProps {
  onOpenBackup: () => void;
  onOpenHearts: () => void;
  onOpenBadges: () => void;
}

const NAV_ITEMS: {
  id: ActiveView;
  label: string;
  short: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'roadmap', label: 'Lộ trình', short: 'Lộ trình', icon: Map },
  { id: 'lesson', label: 'Học & Output', short: 'Output', icon: Mic },
  { id: 'canvas', label: 'Tập viết', short: 'Viết tay', icon: PenTool },
  { id: 'flashcards', label: 'Thẻ SRS', short: 'SRS', icon: Layers },
  { id: 'phonetics', label: 'Phát âm', short: 'Phát âm', icon: Volume2 },
  { id: 'topik', label: 'TOPIK I', short: 'TOPIK', icon: Trophy },
];

export const Header: React.FC<HeaderProps> = ({
  onOpenBackup,
  onOpenHearts,
  onOpenBadges,
}) => {
  const {
    state,
    authUser,
    cloudSyncStatus,
    dueSrsCount,
    signInWithGoogle,
    setView,
    toggleTtsRate,
    toggleSound,
  } = useProgress();

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FFFBF7]/95 backdrop-blur-md border-b-2 border-[#F4E1E6]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setView('roadmap')}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <div className="w-10 h-10 rounded-full bg-[#FFE0EB] border-2 border-[#564238] flex items-center justify-center shadow-[0_3px_0_#564238] group-hover:scale-105 transition overflow-hidden">
              <Mascot who="chiikawa" className="w-9 h-9" />
            </div>
            <div className="leading-tight hidden sm:block">
              <div className="font-black text-[#564238] text-sm sm:text-base tracking-tight">
                Chiikawa <span className="text-[#D95B87]">Korean</span>
              </div>
              <div className="text-[11px] font-bold text-[#8C7360]">
                Vitamin 1+2 • Cloud Sync
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-1 bg-[#FFF7E6] p-1 rounded-2xl border-2 border-[#F4E1E6]"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = state.activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-nav-view={item.id}
                  onClick={() => setView(item.id)}
                  className={`relative px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#FFB8D0] text-[#564238] border border-[#564238] shadow-[0_2px_0_#564238]'
                      : 'text-[#6E5644] hover:bg-[#FFE0EB]/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === 'flashcards' && dueSrsCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#564238] text-white text-[10px] font-black">
                      {dueSrsCount > 99 ? '99+' : dueSrsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Gamified Status + Google Account Pill */}
          <div className="flex items-center gap-1.5">
            <div
              className="flex items-center gap-1 px-2 py-1 rounded-xl bg-[#FFF2CC] border-2 border-[#FFE08A] text-[#6B4E16] text-xs font-black"
              title={`Chuỗi ${state.streak} ngày học • Khiên Streak Freeze: ${state.streakFreezes}`}
            >
              <span>🔥</span>
              <span>{state.streak}</span>
              {state.streakFreezes > 0 && (
                <span className="inline-flex items-center text-[10px] text-[#355C7D]">
                  <Shield className="w-3 h-3 fill-[#A8DAFF] text-[#355C7D]" />
                </span>
              )}
            </div>

            <div
              className="flex items-center gap-1 px-2 py-1 rounded-xl bg-[#FFE0EB] border-2 border-[#FFB8D0] text-[#8E3B5A] text-xs font-black"
              title="Điểm kinh nghiệm (XP)"
            >
              <span>⭐</span>
              <span>{state.xp}</span>
            </div>

            <button
              type="button"
              onClick={onOpenHearts}
              className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-600 text-xs font-black transition"
              title="Số tim (nhấn để hồi tim miễn phí)"
            >
              <span>❤️</span>
              <span>{state.hearts}</span>
            </button>

            <button
              type="button"
              onClick={onOpenBadges}
              className="hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[#EAE2FF] hover:bg-[#DDD2FF] border border-[#CBB8FF] text-[#5B4485] text-[11px] font-black transition"
              title="Bộ sưu tập Huy hiệu Chiikawa"
            >
              <Award className="w-3.5 h-3.5" />
              <span>{state.unlockedBadges.length}</span>
            </button>

            <button
              type="button"
              onClick={toggleTtsRate}
              className="hidden xl:inline-flex px-2 py-1 rounded-xl bg-[#DCF0FF] hover:bg-[#C2E5FF] border border-[#A8DAFF] text-[#355C7D] text-[11px] font-extrabold transition"
              title="Đổi tốc độ đọc tiếng Hàn (1.0x / 0.72x)"
            >
              {state.ttsRate < 1 ? '🐢 0.7x' : '1.0x'}
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="p-2 rounded-xl bg-[#FFF2CC] hover:bg-[#FFE599] border border-[#FFE08A] text-[#564238] transition"
              title={state.soundOn ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'}
              aria-label="Bật tắt âm thanh"
            >
              {state.soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {authUser ? (
              <button
                type="button"
                onClick={onOpenBackup}
                className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-2xl bg-[#D6F5E7] hover:bg-[#BCECD7] border-2 border-[#564238] shadow-[0_2px_0_#564238] text-[#2F6F55] text-xs font-black transition"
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
                <span className="hidden sm:inline max-w-[90px] truncate text-[#564238]">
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
                className="btn-3d flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white hover:bg-[#FFF5F8] border-2 border-[#564238] shadow-[0_2px_0_#564238] text-[#564238] text-xs font-black whitespace-nowrap transition"
                title="Đăng nhập Google để lưu & đồng bộ tiến độ giữa điện thoại và máy tính"
              >
                <LogIn className="w-3.5 h-3.5 text-[#D95B87]" />
                <span>Đăng nhập Google</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Điều hướng di động"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFBF7]/95 backdrop-blur-md border-t-2 border-[#F4E1E6] px-2 py-1.5"
      >
        <div className="grid grid-cols-6 gap-1 max-w-xl mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-black transition ${
                  active ? 'bg-[#FFE0EB] text-[#8E3B5A]' : 'text-[#7D6654]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="truncate">{item.short}</span>
                {item.id === 'flashcards' && dueSrsCount > 0 && (
                  <span className="absolute top-0.5 right-1 w-2 h-2 rounded-full bg-[#D95B87]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
