import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  LogIn,
  LogOut,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { CHIIKAWA_BADGES } from '../engines/srsScheduler';
import { Mascot } from './Mascot';

export const BackupModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const {
    state,
    authUser,
    cloudSyncStatus,
    authNeedsExternalBrowser,
    authErrorMessage,
    signInWithGoogle,
    signOutGoogle,
    syncNowToCloud,
    exportBackup,
    importBackup,
    resetProgress,
    updateDisplayName,
  } = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const standaloneUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && importBackup(reader.result)) {
        onClose();
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#4A3728]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border-2 border-[#FFB8D0] space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[#564238] flex items-center gap-2">
            <Cloud className="w-5 h-5 text-[#2F6F55]" /> Tài khoản Google &amp; Đồng bộ Cloud
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#8C7360] hover:bg-[#FFF2CC]"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Google Account + Firestore Cloud Sync Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-[#EEF7FF] to-[#D6F5E7]/60 border-2 border-[#A8DAFF] space-y-3">
          {authUser ? (
            <>
              <div className="flex items-center gap-3">
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={authUser.displayName || 'Avatar'}
                    className="w-11 h-11 rounded-full border-2 border-[#564238]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <Mascot who="hachiware" className="w-11 h-11" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-black text-sm text-[#564238] truncate">
                    {authUser.displayName || state.displayName}
                  </div>
                  <div className="text-xs text-[#6E5644] truncate">{authUser.email}</div>
                  <div className="inline-flex items-center gap-1 text-[11px] font-black text-[#2F6F55] mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {cloudSyncStatus === 'syncing'
                      ? 'Đang đồng bộ lên Google Cloud Firestore...'
                      : cloudSyncStatus === 'error'
                        ? 'Tạm ngoại tuyến — sẽ tự đồng bộ khi có mạng'
                        : 'Đã đồng bộ real-time qua Google Cloud Firestore'}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={syncNowToCloud}
                  className="btn-3d flex-1 py-2 px-3 rounded-xl bg-[#A8E6CF] border-2 border-[#564238] text-[#564238] text-xs font-black shadow-[0_2px_0_#564238] inline-flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Đồng bộ ngay
                </button>
                <button
                  type="button"
                  onClick={signOutGoogle}
                  className="py-2 px-3 rounded-xl bg-white hover:bg-rose-50 border-2 border-[#F4E1E6] text-[#6E5644] text-xs font-black inline-flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" /> Đăng xuất
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Mascot who="hachiware" className="w-11 h-11" />
                <div>
                  <div className="font-black text-sm text-[#564238]">
                    Đăng nhập Google để lưu tiến độ đa thiết bị
                  </div>
                  <p className="text-xs text-[#6E5644] mt-0.5 leading-relaxed">
                    Toàn bộ Streak, XP, thẻ từ SRS, điểm viết tay Canvas và Sổ lỗi sai của bạn sẽ tự động đồng bộ giữa điện thoại, iPad và máy tính.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="btn-3d w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-[#FFF5F8] border-2 border-[#564238] shadow-[0_3px_0_#564238] text-[#564238] text-sm font-black inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-[#D95B87]" /> Đăng nhập bằng Google
              </button>
              {authErrorMessage && (
                <div className="p-2.5 rounded-xl bg-[#FFF2CC] border border-[#FFE08A] text-xs font-bold text-[#6B4E16]">
                  {authErrorMessage}
                </div>
              )}
              {authNeedsExternalBrowser && standaloneUrl && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-xl bg-[#FFB8D0] border-2 border-[#564238] text-[#564238] text-xs font-black inline-flex items-center justify-center gap-1.5"
                >
                  Open in Browser to Sign In <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FFFBF7] border-2 border-[#F4E1E6] space-y-2">
          <label className="block text-xs font-extrabold text-[#7D6654]">Tên hiển thị của bạn</label>
          <input
            type="text"
            value={state.displayName}
            onChange={(e) => updateDisplayName(e.target.value)}
            maxLength={80}
            className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#F4E1E6] focus:border-[#FFB8D0] outline-none text-sm font-bold text-[#564238]"
          />
        </div>

        {/* JSON Export / Import (v1 & v2 compatible) */}
        <div className="space-y-2">
          <p className="text-xs text-[#6E5644] leading-relaxed">
            Bạn cũng có thể xuất tệp <code>.json</code> hoặc nạp tệp tiến độ từ <strong>bản v1</strong> (<code>chii_vk_output_v3</code>) — nếu đã đăng nhập Google, dữ liệu nạp sẽ tự đồng bộ lên Cloud!
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={exportBackup}
              className="btn-3d py-2.5 px-4 rounded-2xl bg-[#A8E6CF] hover:bg-[#91DEC1] text-[#564238] text-xs font-black border-2 border-[#564238] shadow-[0_3px_0_#564238] flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Xuất tệp (.json)
            </button>
            <label className="btn-3d py-2.5 px-4 rounded-2xl bg-[#A8DAFF] hover:bg-[#93CFFF] text-[#564238] text-xs font-black border-2 border-[#564238] shadow-[0_3px_0_#564238] flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4" /> Nạp tệp v1 / v2
              <input type="file" accept=".json" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        </div>

        <div className="pt-3 border-t border-[#F4E1E6] flex items-center justify-between gap-2">
          <span className="text-xs text-[#8C7360] font-semibold">Muốn học lại từ đầu?</span>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition"
            >
              Đặt lại tiến độ
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-black"
              >
                Xác nhận xóa
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const HeartsModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { state, refillHearts } = useProgress();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#4A3728]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border-2 border-[#FFB8D0] text-center space-y-4">
        <div className="flex justify-center">
          <Mascot who="chiikawa" className="w-16 h-16 float-slow" />
        </div>
        <h3 className="text-xl font-black text-[#564238]">Tim học tập cùng Chiikawa</h3>
        <p className="text-sm text-[#6E5644]">
          Bạn đang có <strong>{state.hearts}/5</strong> tim ❤️. Đừng lo nếu trả lời nhầm — mọi lỗi sai đều được lưu vào Sổ lỗi sai để ôn lại!
        </p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              refillHearts();
              onClose();
            }}
            className="btn-3d w-full py-3 rounded-2xl bg-[#FFB8D0] hover:bg-[#FFA3C2] text-[#564238] text-sm font-black border-2 border-[#564238] shadow-[0_3px_0_#564238]"
          >
            Hồi đầy 5 Tim miễn phí ❤️
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 rounded-xl text-[#8C7360] hover:bg-[#FFF2CC] text-xs font-bold"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export const BadgesModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { state } = useProgress();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#4A3728]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border-2 border-[#CBB8FF] space-y-4 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[#564238] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#6A4C93]" /> Bộ sưu tập Huy hiệu Chiikawa (
            {state.unlockedBadges.length}/{CHIIKAWA_BADGES.length})
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#8C7360] hover:bg-[#FFF2CC]"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {CHIIKAWA_BADGES.map((badge) => {
            const unlocked = state.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-3.5 rounded-2xl border-2 transition ${
                  unlocked ? badge.color : 'bg-slate-50 border-slate-200 opacity-65 grayscale'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-2xl">{badge.emoji}</span>
                  <Mascot who={badge.mascot} className="w-8 h-8" />
                </div>
                <div className="font-black text-sm text-[#564238]">{badge.title}</div>
                <p className="text-[11px] text-[#6E5644] mt-0.5 leading-snug">{badge.description}</p>
                <div className="mt-2 text-[10px] font-black uppercase">
                  {unlocked ? (
                    <span className="text-[#2F6F55]">✓ Đã mở khóa</span>
                  ) : (
                    <span className="text-slate-400">🔒 Chưa đạt</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
