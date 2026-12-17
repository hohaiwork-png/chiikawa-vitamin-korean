import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import {
  doc,
  getFirestore,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { UserProgressState } from './types/curriculum';
import { migrateImportedProgress } from './services/storage/v1Migration';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo:
        u?.providerData?.map((p) => ({ providerId: p.providerId, email: p.email })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface CloudProgressDocument {
  uid: string;
  schemaVersion: 2;
  displayName: string;
  activeBook: 1 | 2;
  activeUnitId: string;
  ttsRate: number;
  soundOn: boolean;
  hearts: number;
  streak: number;
  bestStreak: number;
  streakFreezes: number;
  lastStudyDate: string;
  lastFreezeGrantWeek: string;
  xp: number;
  dailyXp: number;
  dailyGoal: number;
  dailyDate: string;
  dailyQuests: UserProgressState['dailyQuests'];
  completedUnits: string[];
  spokenUnits: string[];
  roleplayCompletedUnits: string[];
  masteredWords: string[];
  masteredGrammar: string[];
  writtenWords: string[];
  canvasBestScores: Record<string, number>;
  srsCards: UserProgressState['srsCards'];
  mistakeBank: UserProgressState['mistakeBank'];
  unlockedBadges: string[];
  topikBestScores: Record<string, number>;
  cafeRpg: UserProgressState['cafeRpg'];
  createdAt: number;
  updatedAt: number;
}

/**
 * Serializes UserProgressState into the exact schema validated by firestore.rules.
 */
export function serializeProgressForFirestore(
  state: UserProgressState,
  uid: string,
  existingCreatedAt?: number,
): CloudProgressDocument {
  const now = Date.now();
  const createdAt =
    typeof existingCreatedAt === 'number' && existingCreatedAt > 0
      ? Math.floor(existingCreatedAt)
      : now;
  const updatedAt = Math.max(createdAt, Math.floor(state.updatedAt || now));

  const clampEntries = <T,>(obj: Record<string, T>, max: number): Record<string, T> =>
    Object.fromEntries(Object.entries(obj || {}).slice(0, max));

  const rawRpg = state.cafeRpg;
  const companion =
    rawRpg?.companion === 'hachiware' || rawRpg?.companion === 'usagi'
      ? rawRpg.companion
      : 'chiikawa';
  const berryCoins = Math.max(0, Math.min(10000000, Math.round(rawRpg?.berryCoins ?? 50)));
  const totalCoinsEarned = Math.max(
    berryCoins,
    Math.min(10000000, Math.round(rawRpg?.totalCoinsEarned ?? berryCoins)),
  );
  const minigameBestScores: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawRpg?.minigameBestScores || {}).slice(0, 20)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      minigameBestScores[k] = Math.round(v);
    }
  }

  return {
    uid: uid.slice(0, 128),
    schemaVersion: 2,
    displayName: (state.displayName || 'Bạn học Chiikawa').trim().slice(0, 80) || 'Bạn học Chiikawa',
    activeBook: state.activeBook === 2 ? 2 : 1,
    activeUnitId: (state.activeUnitId || '1-2-1').slice(0, 16),
    ttsRate: Math.max(0.5, Math.min(1.5, Number(state.ttsRate) || 1.0)),
    soundOn: Boolean(state.soundOn),
    hearts: Math.max(0, Math.min(5, Math.round(state.hearts ?? 5))),
    streak: Math.max(0, Math.min(10000, Math.round(state.streak ?? 1))),
    bestStreak: Math.max(0, Math.min(10000, Math.round(state.bestStreak ?? 1))),
    streakFreezes: Math.max(0, Math.min(2, Math.round(state.streakFreezes ?? 1))),
    lastStudyDate: (state.lastStudyDate || '').slice(0, 16),
    lastFreezeGrantWeek: (state.lastFreezeGrantWeek || '').slice(0, 16),
    xp: Math.max(0, Math.min(10000000, Math.round(state.xp ?? 0))),
    dailyXp: Math.max(0, Math.min(100000, Math.round(state.dailyXp ?? 0))),
    dailyGoal: Math.max(20, Math.min(500, Math.round(state.dailyGoal ?? 50))),
    dailyDate: (state.dailyDate || new Date().toISOString().slice(0, 10)).slice(0, 16),
    dailyQuests: (state.dailyQuests || []).slice(0, 5),
    completedUnits: (state.completedUnits || []).slice(0, 30),
    spokenUnits: (state.spokenUnits || []).slice(0, 30),
    roleplayCompletedUnits: (state.roleplayCompletedUnits || []).slice(0, 30),
    masteredWords: (state.masteredWords || []).slice(0, 1000),
    masteredGrammar: (state.masteredGrammar || []).slice(0, 150),
    writtenWords: (state.writtenWords || []).slice(0, 500),
    canvasBestScores: clampEntries(state.canvasBestScores || {}, 500),
    srsCards: clampEntries(state.srsCards || {}, 1000),
    mistakeBank: (state.mistakeBank || []).slice(0, 100),
    unlockedBadges: (state.unlockedBadges || []).slice(0, 30),
    topikBestScores: clampEntries(state.topikBestScores || {}, 10),
    cafeRpg: {
      companion,
      berryCoins,
      totalCoinsEarned,
      ownedItems: (rawRpg?.ownedItems || []).slice(0, 40),
      equippedDecor: (rawRpg?.equippedDecor || []).slice(0, 16),
      equippedOutfit: (rawRpg?.equippedOutfit || '').slice(0, 40),
      unlockedRecipes: (rawRpg?.unlockedRecipes || ['recipe-americano', 'recipe-strawberry-cake']).slice(
        0,
        24,
      ),
      defeatedBosses: (rawRpg?.defeatedBosses || []).slice(0, 20),
      powerUps: {
        hint5050: Math.max(0, Math.min(99, Math.round(rawRpg?.powerUps?.hint5050 ?? 1))),
        heartPotion: Math.max(0, Math.min(99, Math.round(rawRpg?.powerUps?.heartPotion ?? 1))),
      },
      doubleCoinUntil: Math.max(0, Math.floor(rawRpg?.doubleCoinUntil ?? 0)),
      minigameBestScores,
    },
    createdAt,
    updatedAt,
  };
}

export function deserializeCloudProgress(
  data: Record<string, unknown>,
  currentView: UserProgressState['activeView'],
  currentLessonTab: UserProgressState['lessonTab'],
): { progress: UserProgressState; createdAt: number } {
  const normalized = migrateImportedProgress({
    ...data,
    profileId: typeof data.uid === 'string' ? data.uid : undefined,
    lastStudyDate:
      typeof data.lastStudyDate === 'string' && data.lastStudyDate.length > 0
        ? data.lastStudyDate
        : null,
    lastFreezeGrantWeek:
      typeof data.lastFreezeGrantWeek === 'string' && data.lastFreezeGrantWeek.length > 0
        ? data.lastFreezeGrantWeek
        : null,
  });
  return {
    progress: {
      ...normalized,
      activeView: currentView,
      lessonTab: currentLessonTab,
    },
    createdAt: typeof data.createdAt === 'number' ? data.createdAt : Date.now(),
  };
}

export async function signInWithGooglePopup(): Promise<{
  user?: User;
  needsExternalBrowser?: boolean;
  errorCode?: string;
  errorMessage?: string;
}> {
  if (typeof window !== 'undefined') {
    const standaloneUrl = new URL(window.location.href);
    if (standaloneUrl.hostname === '127.0.0.1') {
      standaloneUrl.hostname = 'localhost';
      window.location.replace(standaloneUrl.toString());
      return {};
    }
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    return { user: cred.user };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);
    const popupProblem =
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain';
    return {
      needsExternalBrowser: popupProblem,
      errorCode: code,
      errorMessage: msg,
    };
  }
}

export async function signOutFromGoogle(): Promise<void> {
  await signOut(auth);
}

export function listenAuthState(cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export function subscribeUserProgressDoc(
  uid: string,
  onDoc: (data: Record<string, unknown> | null) => void,
  onErr: (err: unknown) => void,
): Unsubscribe {
  const path = `userProgress/${uid}`;
  const ref = doc(db, 'userProgress', uid);
  return onSnapshot(
    ref,
    (snap) => {
      onDoc(snap.exists() ? (snap.data() as Record<string, unknown>) : null);
    },
    (err) => {
      onErr(err);
      try {
        handleFirestoreError(err, OperationType.GET, path);
      } catch {
        // already logged structured JSON
      }
    },
  );
}

export async function writeUserProgressDoc(
  uid: string,
  state: UserProgressState,
  existingCreatedAt?: number,
): Promise<number> {
  const path = `userProgress/${uid}`;
  const ref = doc(db, 'userProgress', uid);
  const payload = serializeProgressForFirestore(state, uid, existingCreatedAt);
  try {
    await setDoc(ref, payload);
    return payload.createdAt;
  } catch (err) {
    handleFirestoreError(err, existingCreatedAt ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}
