import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  ActiveView,
  DailyQuest,
  LessonTab,
  MascotId,
  MistakeItem,
  UserProgressState,
} from '../types/curriculum';
import {
  CHIIKAWA_BADGES,
  evaluateUnlockedBadges,
  recordStudyActivity,
  scheduleSrsCard,
  type SrsRating,
} from '../engines/srsScheduler';
import {
  awardBerryCoins,
  computeCafeLevel,
  computeOwnerStats,
  purchaseShopItem,
  recordBossVictory,
  toggleEquipItem,
  type CafeLevelInfo,
  type OwnerStats,
} from '../engines/cafeRpgEngine';
import { getRecipe, VIP_BOSSES } from '../data/cafeCatalog';
import { playSfx, stopKoreanAudio } from '../services/audioService';
import {
  checkBackendCapabilities,
  exportProgressJson,
  loadLocalProgress,
  saveLocalProgress,
} from '../services/storage/syncProvider';
import { createDefaultState, migrateImportedProgress } from '../services/storage/v1Migration';
import { getAllCombinedVocab, getAllVocab } from '../data/curriculum';
import {
  deserializeCloudProgress,
  listenAuthState,
  signInWithGooglePopup,
  signOutFromGoogle,
  subscribeUserProgressDoc,
  writeUserProgressDoc,
} from '../firebase';

interface ToastState {
  message: string;
  visible: boolean;
}

export type CloudSyncStatus = 'guest' | 'syncing' | 'synced' | 'error';
export type AppTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'chii_vk_theme';

interface ProgressContextValue {
  state: UserProgressState;
  toast: ToastState;
  theme: AppTheme;
  focusMode: boolean;
  quickSearchOpen: boolean;
  selectedTopicId: string | null;
  selectedSrsTopicId: string;
  activeBossId: string | null;
  cafeLevel: CafeLevelInfo;
  ownerStats: OwnerStats;
  authUser: User | null;
  authLoading: boolean;
  cloudSyncStatus: CloudSyncStatus;
  authNeedsExternalBrowser: boolean;
  authErrorMessage: string | null;
  apiOnline: boolean;
  aiRoleplayEnabled: boolean;
  dueSrsCount: number;
  totalVocabCount: number;
  unresolvedMistakesCount: number;
  showToast: (msg: string) => void;
  toggleTheme: () => void;
  toggleFocusMode: () => void;
  setQuickSearchOpen: (open: boolean) => void;
  setSelectedTopicId: (topicId: string | null) => void;
  setSelectedSrsTopicId: (topicId: string) => void;
  setActiveBossId: (bossId: string | null) => void;
  openTopic: (topicId: string) => void;
  openTopicInSrs: (topicId: string) => void;
  openVipBoss: (bossId: string) => void;
  signInWithGoogle: () => Promise<void>;
  signOutGoogle: () => Promise<void>;
  syncNowToCloud: () => Promise<void>;
  setView: (view: ActiveView, opts?: { unitId?: string; lessonTab?: LessonTab; book?: 1 | 2 }) => void;
  setActiveBook: (book: 1 | 2) => void;
  setLessonTab: (tab: LessonTab) => void;
  toggleTtsRate: () => void;
  toggleSound: () => void;
  addXp: (amount: number, reason?: string) => void;
  loseHeart: () => void;
  refillHearts: () => void;
  markSpokenUnit: (unitId: string, xpReward?: number) => void;
  markRoleplayComplete: (unitId: string) => void;
  markUnitComplete: (unitId: string) => void;
  markGrammarMastered: (grammarId: string) => void;
  recordCanvasWord: (wordKey: string, score?: number) => void;
  reviewSrsCard: (cardId: string, rating: SrsRating) => void;
  addMistake: (item: Omit<MistakeItem, 'id' | 'addedAt' | 'resolved'>) => void;
  resolveMistake: (mistakeId: string) => void;
  recordTopikResult: (mode: string, percent: number) => void;
  claimQuest: (questId: string) => void;
  earnBerryCoins: (baseAmount: number, reason?: string) => number;
  buyCafeItem: (itemId: string) => boolean;
  toggleEquipCafeItem: (itemId: string) => void;
  useCafePowerUp: (kind: 'hint5050' | 'heartPotion') => boolean;
  setCafeCompanion: (companion: MascotId) => void;
  completeBossBattle: (bossId: string) => { earnedCoins: number; unlockedRecipeId?: string; firstClear: boolean };
  recordMinigameScore: (gameId: string, score: number, rewardCoins: number, rewardXp: number) => void;
  exportBackup: () => void;
  importBackup: (rawJson: string) => boolean;
  resetProgress: () => void;
  updateDisplayName: (name: string) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<UserProgressState>(() => loadLocalProgress());
  const [toast, setToast] = useState<ToastState>({ message: '', visible: false });
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [focusMode, setFocusMode] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedSrsTopicId, setSelectedSrsTopicId] = useState<string>('all');
  const [activeBossId, setActiveBossId] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('guest');
  const [authNeedsExternalBrowser, setAuthNeedsExternalBrowser] = useState(false);
  const [authErrorMessage, setAuthErrorMessage] = useState<string | null>(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [aiRoleplayEnabled, setAiRoleplayEnabled] = useState(false);

  const toastTimer = useRef<number | null>(null);
  const cloudCreatedAtRef = useRef<number | undefined>(undefined);
  const lastRemoteUpdatedAtRef = useRef<number>(0);
  const suppressNextCloudPushRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3200);
  }, []);

  // Apply Warm Cocoa Dark / Milk Cream Light theme attribute
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: AppTheme = prev === 'light' ? 'dark' : 'light';
      showToast(
        next === 'dark'
          ? '🌙 Đã bật giao diện Ca-cao Ấm dịu mắt cho buổi tối'
          : '☀️ Đã bật giao diện Kem Sữa Pastel sáng trong',
      );
      return next;
    });
  }, [showToast]);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((prev) => {
      const next = !prev;
      showToast(
        next
          ? '🎯 Đã bật Chế độ Tập trung — ẩn thanh điều hướng phụ'
          : '✨ Đã tắt Chế độ Tập trung',
      );
      return next;
    });
  }, [showToast]);

  // Persist locally for instant offline PWA responsiveness
  useEffect(() => {
    saveLocalProgress(state);
  }, [state]);

  // Check Express backend capabilities (AI Roleplay availability)
  useEffect(() => {
    checkBackendCapabilities().then((caps) => {
      setApiOnline(caps.apiOnline);
      setAiRoleplayEnabled(caps.aiRoleplayEnabled);
    });
  }, []);

  // Firebase Auth listener + strictly auth-gated Firestore realtime subscription
  useEffect(() => {
    let unsubDoc: (() => void) | null = null;
    const unsubAuth = listenAuthState((user) => {
      unsubDoc?.();
      unsubDoc = null;
      setAuthUser(user);
      setAuthLoading(false);

      if (!user) {
        cloudCreatedAtRef.current = undefined;
        setCloudSyncStatus('guest');
        return;
      }

      setAuthNeedsExternalBrowser(false);
      setAuthErrorMessage(null);
      setCloudSyncStatus('syncing');

      unsubDoc = subscribeUserProgressDoc(
        user.uid,
        (docData) => {
          if (!docData) {
            // First sign-in: seed Firestore with current local progress + Google displayName
            const initial: UserProgressState = {
              ...stateRef.current,
              profileId: user.uid,
              displayName:
                user.displayName && stateRef.current.displayName === 'Bạn học Chiikawa'
                  ? user.displayName.slice(0, 80)
                  : stateRef.current.displayName,
              updatedAt: Date.now(),
            };
            writeUserProgressDoc(user.uid, initial)
              .then((createdAt) => {
                cloudCreatedAtRef.current = createdAt;
                lastRemoteUpdatedAtRef.current = initial.updatedAt;
                setCloudSyncStatus('synced');
              })
              .catch(() => setCloudSyncStatus('error'));
            return;
          }

          const { progress, createdAt } = deserializeCloudProgress(
            docData,
            stateRef.current.activeView,
            stateRef.current.lessonTab,
          );
          cloudCreatedAtRef.current = createdAt;

          // If cloud doc is newer (or local has 0 XP while cloud has progress), adopt cloud state
          const localXp = stateRef.current.xp;
          const cloudXp = progress.xp;
          if (
            progress.updatedAt > stateRef.current.updatedAt ||
            (localXp === 0 && cloudXp > 0)
          ) {
            suppressNextCloudPushRef.current = true;
            lastRemoteUpdatedAtRef.current = progress.updatedAt;
            setState(progress);
          } else if (stateRef.current.updatedAt > progress.updatedAt && localXp > cloudXp) {
            // Local has unsynced gains earned while offline — push merged state to cloud
            writeUserProgressDoc(user.uid, { ...stateRef.current, profileId: user.uid }, createdAt)
              .then(() => setCloudSyncStatus('synced'))
              .catch(() => setCloudSyncStatus('error'));
            return;
          }
          setCloudSyncStatus('synced');
        },
        () => {
          setCloudSyncStatus('error');
        },
      );
    });

    return () => {
      unsubDoc?.();
      unsubAuth();
    };
  }, []);

  // Debounced cloud sync whenever signed-in user's progress changes
  useEffect(() => {
    if (!authUser) return;
    if (suppressNextCloudPushRef.current) {
      suppressNextCloudPushRef.current = false;
      return;
    }
    if (state.updatedAt <= lastRemoteUpdatedAtRef.current) return;

    setCloudSyncStatus('syncing');
    const timer = window.setTimeout(() => {
      writeUserProgressDoc(authUser.uid, state, cloudCreatedAtRef.current)
        .then((createdAt) => {
          cloudCreatedAtRef.current = createdAt;
          lastRemoteUpdatedAtRef.current = state.updatedAt;
          setCloudSyncStatus('synced');
        })
        .catch(() => {
          setCloudSyncStatus('error');
        });
    }, 650);

    return () => window.clearTimeout(timer);
  }, [authUser, state]);

  const signInWithGoogle = useCallback(async () => {
    setAuthErrorMessage(null);
    const inIframe = typeof window !== 'undefined' && window.self !== window.top;
    const res = await signInWithGooglePopup();
    if (res.user) {
      playSfx('correct', stateRef.current.soundOn);
      showToast(`🎉 Xin chào ${res.user.displayName || 'bạn'}! Tiến độ đang tự đồng bộ lên Google Cloud.`);
      return;
    }
    if (res.needsExternalBrowser || inIframe) {
      setAuthNeedsExternalBrowser(true);
      setAuthErrorMessage(
        res.errorCode === 'auth/unauthorized-domain'
          ? 'Tên miền đang cập nhật xác thực (~60 giây). Hãy tải lại trang hoặc mở trong tab trình duyệt mới để đăng nhập.'
          : 'Trình duyệt chặn cửa sổ bật lên (hoặc đang mở trong khung xem trước). Hãy bấm "Mở bằng trình duyệt để đăng nhập".',
      );
      showToast('⚠️ Hãy mở link trong tab trình duyệt chính để đăng nhập Google.');
    } else if (res.errorMessage) {
      setAuthErrorMessage(res.errorMessage);
      showToast('❌ Chưa đăng nhập được Google — thử lại nhé.');
    }
  }, [showToast]);

  const signOutGoogle = useCallback(async () => {
    await signOutFromGoogle();
    showToast('👋 Đã đăng xuất Google. Bạn vẫn có thể tiếp tục học offline trên máy này.');
  }, [showToast]);

  const syncNowToCloud = useCallback(async () => {
    if (!authUser) {
      await signInWithGoogle();
      return;
    }
    setCloudSyncStatus('syncing');
    try {
      const createdAt = await writeUserProgressDoc(
        authUser.uid,
        { ...stateRef.current, updatedAt: Date.now() },
        cloudCreatedAtRef.current,
      );
      cloudCreatedAtRef.current = createdAt;
      setCloudSyncStatus('synced');
      showToast('☁️ Đã đồng bộ tiến độ lên Google Cloud Firestore!');
    } catch {
      setCloudSyncStatus('error');
      showToast('⚠️ Đồng bộ tạm lỗi — tiến độ vẫn được giữ an toàn trên máy.');
    }
  }, [authUser, showToast, signInWithGoogle]);

  const commitWithGamification = useCallback(
    (
      updater: (prev: UserProgressState) => {
        next: UserProgressState;
        questMetric?: DailyQuest['metric'];
        questDelta?: number;
        studied?: boolean;
        skipAutoCoins?: boolean;
      },
      soundOnFallback = true,
    ) => {
      let unlockedNow: string[] = [];
      let freezeNotified = false;

      setState((prev) => {
        const { next: rawNext, questMetric, questDelta = 1, studied, skipAutoCoins } = updater(prev);
        let working = rawNext;

        if (!skipAutoCoins) {
          const xpDelta = Math.max(0, working.xp - prev.xp);
          if (xpDelta > 0) {
            const baseCoins = Math.max(1, Math.round(xpDelta * 0.5));
            const { nextRpg } = awardBerryCoins(working.cafeRpg, baseCoins);
            working = { ...working, cafeRpg: nextRpg };
          }
        }

        if (studied) {
          const rec = recordStudyActivity(working);
          working = rec.nextState;
          if (rec.freezeUsed) freezeNotified = true;
        }

        if (questMetric) {
          working = {
            ...working,
            dailyQuests: working.dailyQuests.map((q) =>
              q.metric === questMetric
                ? { ...q, progress: Math.min(q.target, q.progress + questDelta) }
                : q,
            ),
          };
        }

        const newBadges = evaluateUnlockedBadges(working);
        unlockedNow = newBadges.filter((id) => !prev.unlockedBadges.includes(id));
        return {
          ...working,
          unlockedBadges: newBadges,
          updatedAt: Date.now(),
        };
      });

      if (freezeNotified) {
        showToast('🧊 Đã dùng 1 Khiên Streak Freeze để bảo toàn chuỗi ngày học của bạn!');
      }
      if (unlockedNow.length > 0) {
        const b = CHIIKAWA_BADGES.find((item) => item.id === unlockedNow[0]);
        if (b) {
          playSfx('badgeUnlock', soundOnFallback);
          showToast(`🏅 Mở khóa huy hiệu mới: ${b.emoji} ${b.title}!`);
        }
      }
    },
    [showToast],
  );

  const setView = useCallback(
    (view: ActiveView, opts?: { unitId?: string; lessonTab?: LessonTab; book?: 1 | 2 }) => {
      stopKoreanAudio();
      setState((prev) => ({
        ...prev,
        activeView: view,
        activeUnitId: opts?.unitId ?? prev.activeUnitId,
        lessonTab: opts?.lessonTab ?? prev.lessonTab,
        activeBook: opts?.book ?? prev.activeBook,
      }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const setActiveBook = useCallback((book: 1 | 2) => {
    setState((prev) => ({ ...prev, activeBook: book, updatedAt: Date.now() }));
  }, []);

  const setLessonTab = useCallback((tab: LessonTab) => {
    stopKoreanAudio();
    setState((prev) => ({ ...prev, lessonTab: tab }));
  }, []);

  const toggleTtsRate = useCallback(() => {
    setState((prev) => {
      const nextRate = prev.ttsRate === 1.0 ? 0.72 : 1.0;
      showToast(
        nextRate < 1
          ? '🐢 Đã chuyển giọng đọc chậm (0.72x) để nghe rõ biến âm'
          : '🔊 Đã chuyển giọng đọc tốc độ chuẩn bản xứ (1.0x)',
      );
      return { ...prev, ttsRate: nextRate, updatedAt: Date.now() };
    });
  }, [showToast]);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const nextSound = !prev.soundOn;
      showToast(nextSound ? '🔔 Đã bật âm thanh hiệu ứng' : '🔇 Đã tắt âm thanh hiệu ứng');
      return { ...prev, soundOn: nextSound, updatedAt: Date.now() };
    });
  }, [showToast]);

  const addXp = useCallback(
    (amount: number, reason?: string) => {
      commitWithGamification(
        (prev) => ({
          next: { ...prev, xp: prev.xp + amount, dailyXp: prev.dailyXp + amount },
          studied: true,
        }),
        state.soundOn,
      );
      if (reason) showToast(`+${amount} XP ⭐ ${reason}`);
    },
    [commitWithGamification, showToast, state.soundOn],
  );

  const loseHeart = useCallback(() => {
    setState((prev) => ({ ...prev, hearts: Math.max(0, prev.hearts - 1), updatedAt: Date.now() }));
  }, []);

  const refillHearts = useCallback(() => {
    setState((prev) => ({ ...prev, hearts: 5, updatedAt: Date.now() }));
    playSfx('correct', state.soundOn);
    showToast('❤️ Đã hồi đầy 5 Tim miễn phí! Tiếp tục học nhé~');
  }, [showToast, state.soundOn]);

  const markSpokenUnit = useCallback(
    (unitId: string, xpReward = 15) => {
      commitWithGamification(
        (prev) => {
          const already = prev.spokenUnits.includes(unitId);
          return {
            next: {
              ...prev,
              spokenUnits: already ? prev.spokenUnits : [...prev.spokenUnits, unitId],
              xp: prev.xp + (already ? 5 : xpReward),
              dailyXp: prev.dailyXp + (already ? 5 : xpReward),
            },
            questMetric: 'roleplay',
            questDelta: 1,
            studied: true,
          };
        },
        state.soundOn,
      );
    },
    [commitWithGamification, state.soundOn],
  );

  const markRoleplayComplete = useCallback(
    (unitId: string) => {
      playSfx('fanfare', state.soundOn);
      commitWithGamification(
        (prev) => {
          const alreadyRp = prev.roleplayCompletedUnits.includes(unitId);
          const alreadySpoken = prev.spokenUnits.includes(unitId);
          const reward = alreadyRp ? 10 : 30;
          return {
            next: {
              ...prev,
              spokenUnits: alreadySpoken ? prev.spokenUnits : [...prev.spokenUnits, unitId],
              roleplayCompletedUnits: alreadyRp
                ? prev.roleplayCompletedUnits
                : [...prev.roleplayCompletedUnits, unitId],
              xp: prev.xp + reward,
              dailyXp: prev.dailyXp + reward,
            },
            questMetric: 'roleplay',
            questDelta: 1,
            studied: true,
          };
        },
        state.soundOn,
      );
      showToast('🎉 Hoàn thành trọn vẹn Roleplay 3 lượt! +30 XP ⭐');
    },
    [commitWithGamification, showToast, state.soundOn],
  );

  const markUnitComplete = useCallback(
    (unitId: string) => {
      playSfx('fanfare', state.soundOn);
      commitWithGamification(
        (prev) => {
          const already = prev.completedUnits.includes(unitId);
          const reward = already ? 10 : 35;
          return {
            next: {
              ...prev,
              completedUnits: already ? prev.completedUnits : [...prev.completedUnits, unitId],
              xp: prev.xp + reward,
              dailyXp: prev.dailyXp + reward,
            },
            studied: true,
          };
        },
        state.soundOn,
      );
    },
    [commitWithGamification, state.soundOn],
  );

  const recordCanvasWord = useCallback(
    (wordKey: string, score?: number) => {
      playSfx('strokeDone', state.soundOn);
      commitWithGamification(
        (prev) => {
          const already = prev.writtenWords.includes(wordKey);
          const prevBest = prev.canvasBestScores[wordKey] ?? 0;
          const nextBest = typeof score === 'number' ? Math.max(prevBest, score) : prevBest;
          const reward = already ? 3 : 8;
          return {
            next: {
              ...prev,
              writtenWords: already ? prev.writtenWords : [...prev.writtenWords, wordKey],
              canvasBestScores:
                typeof score === 'number'
                  ? { ...prev.canvasBestScores, [wordKey]: nextBest }
                  : prev.canvasBestScores,
              xp: prev.xp + reward,
              dailyXp: prev.dailyXp + reward,
            },
            questMetric: 'canvas',
            questDelta: 1,
            studied: true,
          };
        },
        state.soundOn,
      );
    },
    [commitWithGamification, state.soundOn],
  );

  const reviewSrsCard = useCallback(
    (cardId: string, rating: SrsRating) => {
      playSfx(rating === 1 ? 'wrong' : 'correct', state.soundOn);
      commitWithGamification(
        (prev) => {
          const updatedCard = scheduleSrsCard(prev.srsCards[cardId], cardId, rating);
          const isMastered = updatedCard.reps >= 2 || rating === 4;
          const masteredWords = isMastered
            ? Array.from(new Set([...prev.masteredWords, cardId]))
            : prev.masteredWords.filter((id) => id !== cardId);
          const reward = rating === 1 ? 2 : 5;
          return {
            next: {
              ...prev,
              srsCards: { ...prev.srsCards, [cardId]: updatedCard },
              masteredWords,
              xp: prev.xp + reward,
              dailyXp: prev.dailyXp + reward,
            },
            questMetric: 'srs',
            questDelta: 1,
            studied: true,
          };
        },
        state.soundOn,
      );
    },
    [commitWithGamification, state.soundOn],
  );

  const addMistake = useCallback((item: Omit<MistakeItem, 'id' | 'addedAt' | 'resolved'>) => {
    setState((prev) => {
      const exists = prev.mistakeBank.some(
        (m) => !m.resolved && m.prompt === item.prompt && m.correctAnswer === item.correctAnswer,
      );
      if (exists) return prev;
      const entry: MistakeItem = {
        ...item,
        id: `mk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        addedAt: Date.now(),
        resolved: false,
      };
      return {
        ...prev,
        mistakeBank: [entry, ...prev.mistakeBank].slice(0, 100),
        updatedAt: Date.now(),
      };
    });
  }, []);

  const resolveMistake = useCallback(
    (mistakeId: string) => {
      playSfx('correct', state.soundOn);
      commitWithGamification(
        (prev) => ({
          next: {
            ...prev,
            mistakeBank: prev.mistakeBank.map((m) =>
              m.id === mistakeId ? { ...m, resolved: true } : m,
            ),
            xp: prev.xp + 5,
            dailyXp: prev.dailyXp + 5,
          },
          questMetric: 'srs',
          questDelta: 1,
          studied: true,
        }),
        state.soundOn,
      );
      showToast('✅ Đã khắc phục lỗi sai! +5 XP');
    },
    [commitWithGamification, showToast, state.soundOn],
  );

  const recordTopikResult = useCallback(
    (mode: string, percent: number) => {
      playSfx(percent >= 70 ? 'fanfare' : 'correct', state.soundOn);
      commitWithGamification(
        (prev) => ({
          next: {
            ...prev,
            topikBestScores: {
              ...prev.topikBestScores,
              [mode]: Math.max(prev.topikBestScores[mode] ?? 0, percent),
            },
            xp: prev.xp + Math.max(15, Math.round(percent * 0.5)),
            dailyXp: prev.dailyXp + Math.max(15, Math.round(percent * 0.5)),
          },
          studied: true,
        }),
        state.soundOn,
      );
    },
    [commitWithGamification, state.soundOn],
  );

  const claimQuest = useCallback(
    (questId: string) => {
      const targetQuest = state.dailyQuests.find((q) => q.id === questId);
      if (!targetQuest || targetQuest.claimed || targetQuest.progress < targetQuest.target) return;
      playSfx('fanfare', state.soundOn);
      commitWithGamification(
        (prev) => ({
          next: {
            ...prev,
            xp: prev.xp + targetQuest.rewardXp,
            dailyXp: prev.dailyXp + targetQuest.rewardXp,
            dailyQuests: prev.dailyQuests.map((q) =>
              q.id === questId ? { ...q, claimed: true } : q,
            ),
          },
          studied: true,
        }),
        state.soundOn,
      );
      showToast(`🎁 Nhận thưởng Nhiệm vụ ngày: +${targetQuest.rewardXp} XP ⭐`);
    },
    [commitWithGamification, showToast, state.dailyQuests, state.soundOn],
  );

  const exportBackup = useCallback(() => {
    exportProgressJson(state);
    showToast('💾 Đã tải xuống tệp sao lưu tiến độ (.json)');
  }, [showToast, state]);

  const importBackup = useCallback(
    (rawJson: string): boolean => {
      try {
        const parsed = JSON.parse(rawJson);
        const migrated = migrateImportedProgress(parsed);
        setState({ ...migrated, updatedAt: Date.now() });
        playSfx('fanfare', true);
        showToast(
          authUser
            ? '✅ Đã nạp tiến độ và tự động đồng bộ lên Google Cloud!'
            : '✅ Đã nạp tiến độ thành công (hỗ trợ cả bản v1 & v2)!',
        );
        return true;
      } catch {
        showToast('❌ Tệp JSON không hợp lệ.');
        return false;
      }
    },
    [authUser, showToast],
  );

  const resetProgress = useCallback(() => {
    const fresh = createDefaultState();
    setState({ ...fresh, updatedAt: Date.now() });
    showToast('🔄 Đã đặt lại tiến độ học tập về ban đầu.');
  }, [showToast]);

  const openTopic = useCallback(
    (topicId: string) => {
      setSelectedTopicId(topicId);
      setView('topics');
    },
    [setView],
  );

  const openTopicInSrs = useCallback(
    (topicId: string) => {
      setSelectedSrsTopicId(topicId);
      setView('flashcards');
    },
    [setView],
  );

  const openVipBoss = useCallback(
    (bossId: string) => {
      setActiveBossId(bossId);
      setView('cafe');
    },
    [setView],
  );

  const markGrammarMastered = useCallback(
    (grammarId: string) => {
      playSfx('correct', state.soundOn);
      commitWithGamification(
        (prev) => {
          const already = (prev.masteredGrammar || []).includes(grammarId);
          return {
            next: {
              ...prev,
              masteredGrammar: already
                ? prev.masteredGrammar
                : [...(prev.masteredGrammar || []), grammarId].slice(0, 150),
              xp: prev.xp + (already ? 2 : 10),
              dailyXp: prev.dailyXp + (already ? 2 : 10),
            },
            studied: true,
          };
        },
        state.soundOn,
      );
    },
    [commitWithGamification, state.soundOn],
  );

  const earnBerryCoins = useCallback(
    (baseAmount: number, reason?: string): number => {
      let earned = 0;
      setState((prev) => {
        const res = awardBerryCoins(prev.cafeRpg, baseAmount);
        earned = res.earned;
        return {
          ...prev,
          cafeRpg: res.nextRpg,
          updatedAt: Date.now(),
        };
      });
      if (reason && earned > 0) {
        showToast(`+${earned} 🍓 Xu Dâu • ${reason}`);
      }
      return earned;
    },
    [showToast],
  );

  const buyCafeItem = useCallback(
    (itemId: string): boolean => {
      const result = purchaseShopItem(stateRef.current, itemId);
      if (!result.ok) {
        playSfx('wrong', stateRef.current.soundOn);
        showToast(`🍓 ${result.reason || 'Chưa mua được vật phẩm này.'}`);
        return false;
      }
      setState(result.nextState);
      playSfx('fanfare', stateRef.current.soundOn);
      showToast('🛍️ Mua thành công! Đã trang bị ngay cho Quán Cà Phê Seoul~');
      return true;
    },
    [showToast],
  );

  const toggleEquipCafeItem = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      cafeRpg: toggleEquipItem(prev.cafeRpg, itemId),
      updatedAt: Date.now(),
    }));
    playSfx('correct', stateRef.current.soundOn);
  }, []);

  const useCafePowerUp = useCallback(
    (kind: 'hint5050' | 'heartPotion'): boolean => {
      const currentCount = stateRef.current.cafeRpg.powerUps?.[kind] ?? 0;
      if (currentCount <= 0) {
        showToast('🎒 Bạn đã hết vật phẩm này — ghé Cửa hàng 🍓 để mua thêm nhé!');
        return false;
      }
      setState((prev) => ({
        ...prev,
        hearts: kind === 'heartPotion' ? 5 : prev.hearts,
        cafeRpg: {
          ...prev.cafeRpg,
          powerUps: {
            ...prev.cafeRpg.powerUps,
            [kind]: Math.max(0, (prev.cafeRpg.powerUps?.[kind] ?? 0) - 1),
          },
        },
        updatedAt: Date.now(),
      }));
      playSfx('correct', stateRef.current.soundOn);
      if (kind === 'heartPotion') showToast('💖 Đã dùng Bình Hồi Tim Dâu Tây — đầy 5/5 Tim!');
      return true;
    },
    [showToast],
  );

  const setCafeCompanion = useCallback(
    (companion: MascotId) => {
      setState((prev) => ({
        ...prev,
        cafeRpg: { ...prev.cafeRpg, companion },
        updatedAt: Date.now(),
      }));
      const names: Record<MascotId, string> = {
        chiikawa: 'Chiikawa',
        hachiware: 'Hachiware',
        usagi: 'Usagi',
      };
      showToast(`✨ Đã đổi chủ quán đồng hành thành ${names[companion]}!`);
    },
    [showToast],
  );

  const completeBossBattle = useCallback(
    (bossId: string) => {
      const boss = VIP_BOSSES.find((b) => b.id === bossId);
      const res = recordBossVictory(stateRef.current.cafeRpg, bossId);
      const rewardXp = boss ? (res.firstClear ? boss.rewardXp : Math.round(boss.rewardXp * 0.4)) : 30;
      playSfx('fanfare', stateRef.current.soundOn);
      commitWithGamification(
        (prev) => ({
          next: {
            ...prev,
            xp: prev.xp + rewardXp,
            dailyXp: prev.dailyXp + rewardXp,
            cafeRpg: res.nextRpg,
          },
          studied: true,
          skipAutoCoins: true,
        }),
        stateRef.current.soundOn,
      );
      const recipe = res.unlockedRecipeId ? getRecipe(res.unlockedRecipeId) : undefined;
      if (recipe) {
        showToast(`🏆 Chiến thắng VIP Boss! Mở khóa công thức ${recipe.emoji} ${recipe.viName} & +${res.earnedCoins} 🍓`);
      } else {
        showToast(`🏆 Thắng Thực khách VIP! +${rewardXp} XP & +${res.earnedCoins} 🍓 Xu Dâu!`);
      }
      return {
        earnedCoins: res.earnedCoins,
        unlockedRecipeId: res.unlockedRecipeId,
        firstClear: res.firstClear,
      };
    },
    [commitWithGamification, showToast],
  );

  const recordMinigameScore = useCallback(
    (gameId: string, score: number, rewardCoins: number, rewardXp: number) => {
      playSfx('fanfare', stateRef.current.soundOn);
      let earnedCoins = 0;
      commitWithGamification(
        (prev) => {
          const coinRes = awardBerryCoins(prev.cafeRpg, Math.max(1, rewardCoins));
          earnedCoins = coinRes.earned;
          const prevBest = prev.cafeRpg.minigameBestScores?.[gameId] ?? 0;
          return {
            next: {
              ...prev,
              xp: prev.xp + Math.max(0, rewardXp),
              dailyXp: prev.dailyXp + Math.max(0, rewardXp),
              cafeRpg: {
                ...coinRes.nextRpg,
                minigameBestScores: {
                  ...coinRes.nextRpg.minigameBestScores,
                  [gameId]: Math.max(prevBest, Math.round(score)),
                },
              },
            },
            studied: true,
            skipAutoCoins: true,
          };
        },
        stateRef.current.soundOn,
      );
      showToast(`🎮 Hoàn thành Minigame! +${rewardXp} XP & +${earnedCoins} 🍓 Xu Dâu`);
    },
    [commitWithGamification, showToast],
  );

  const updateDisplayName = useCallback((displayName: string) => {
    setState((prev) => ({
      ...prev,
      displayName: displayName.trim().slice(0, 80) || prev.displayName,
      updatedAt: Date.now(),
    }));
  }, []);

  const dueSrsCount = useMemo(() => {
    const now = Date.now();
    const allVocab = getAllVocab();
    return allVocab.filter((w) => {
      const card = state.srsCards[w.id];
      if (!card) return true;
      return card.dueAt <= now;
    }).length;
  }, [state.srsCards]);

  const totalVocabCount = useMemo(() => getAllCombinedVocab().length, []);

  const cafeLevel = useMemo(() => computeCafeLevel(state.xp), [state.xp]);
  const ownerStats = useMemo(() => computeOwnerStats(state), [state]);

  const unresolvedMistakesCount = useMemo(
    () => state.mistakeBank.filter((m) => !m.resolved).length,
    [state.mistakeBank],
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      toast,
      theme,
      focusMode,
      quickSearchOpen,
      selectedTopicId,
      selectedSrsTopicId,
      activeBossId,
      cafeLevel,
      ownerStats,
      authUser,
      authLoading,
      cloudSyncStatus,
      authNeedsExternalBrowser,
      authErrorMessage,
      apiOnline,
      aiRoleplayEnabled,
      dueSrsCount,
      totalVocabCount,
      unresolvedMistakesCount,
      showToast,
      toggleTheme,
      toggleFocusMode,
      setQuickSearchOpen,
      setSelectedTopicId,
      setSelectedSrsTopicId,
      setActiveBossId,
      openTopic,
      openTopicInSrs,
      openVipBoss,
      signInWithGoogle,
      signOutGoogle,
      syncNowToCloud,
      setView,
      setActiveBook,
      setLessonTab,
      toggleTtsRate,
      toggleSound,
      addXp,
      loseHeart,
      refillHearts,
      markSpokenUnit,
      markRoleplayComplete,
      markUnitComplete,
      markGrammarMastered,
      recordCanvasWord,
      reviewSrsCard,
      addMistake,
      resolveMistake,
      recordTopikResult,
      claimQuest,
      earnBerryCoins,
      buyCafeItem,
      toggleEquipCafeItem,
      useCafePowerUp,
      setCafeCompanion,
      completeBossBattle,
      recordMinigameScore,
      exportBackup,
      importBackup,
      resetProgress,
      updateDisplayName,
    }),
    [
      state,
      toast,
      theme,
      focusMode,
      quickSearchOpen,
      selectedTopicId,
      selectedSrsTopicId,
      activeBossId,
      cafeLevel,
      ownerStats,
      authUser,
      authLoading,
      cloudSyncStatus,
      authNeedsExternalBrowser,
      authErrorMessage,
      apiOnline,
      aiRoleplayEnabled,
      dueSrsCount,
      totalVocabCount,
      unresolvedMistakesCount,
      showToast,
      toggleTheme,
      toggleFocusMode,
      openTopic,
      openTopicInSrs,
      openVipBoss,
      signInWithGoogle,
      signOutGoogle,
      syncNowToCloud,
      setView,
      setActiveBook,
      setLessonTab,
      toggleTtsRate,
      toggleSound,
      addXp,
      loseHeart,
      refillHearts,
      markSpokenUnit,
      markRoleplayComplete,
      markUnitComplete,
      markGrammarMastered,
      recordCanvasWord,
      reviewSrsCard,
      addMistake,
      resolveMistake,
      recordTopikResult,
      claimQuest,
      earnBerryCoins,
      buyCafeItem,
      toggleEquipCafeItem,
      useCafePowerUp,
      setCafeCompanion,
      completeBossBattle,
      recordMinigameScore,
      exportBackup,
      importBackup,
      resetProgress,
      updateDisplayName,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
