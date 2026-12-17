import type { UserProgressState } from '../../types/curriculum';
import {
  V1_STORAGE_KEY,
  V2_STORAGE_KEY,
  createDefaultState,
  migrateImportedProgress,
} from './v1Migration';

export interface SyncStatus {
  mode: 'local' | 'local-api' | 'firebase-ready';
  aiRoleplayEnabled: boolean;
  lastSyncedAt: number | null;
}

export function isFirebaseConfigured(): boolean {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID,
  );
}

export function loadLocalProgress(): UserProgressState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const rawV2 = window.localStorage.getItem(V2_STORAGE_KEY);
    if (rawV2) {
      return migrateImportedProgress(JSON.parse(rawV2));
    }
    // Seamless automatic upgrade if learner previously used v1 HTML in the same origin
    const rawV1 = window.localStorage.getItem(V1_STORAGE_KEY);
    if (rawV1) {
      const migrated = migrateImportedProgress(JSON.parse(rawV1));
      window.localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    // ignore storage parse issues
  }
  return createDefaultState();
}

export function saveLocalProgress(state: UserProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      V2_STORAGE_KEY,
      JSON.stringify({ ...state, updatedAt: Date.now() }),
    );
  } catch {
    // ignore quota errors
  }
}

export function exportProgressJson(state: UserProgressState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `chiikawa-korean-progress-${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function checkBackendCapabilities(): Promise<{
  apiOnline: boolean;
  aiRoleplayEnabled: boolean;
}> {
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (!res.ok) return { apiOnline: false, aiRoleplayEnabled: false };
    const data = (await res.json()) as { ok?: boolean; aiRoleplayEnabled?: boolean };
    return {
      apiOnline: Boolean(data.ok),
      aiRoleplayEnabled: Boolean(data.aiRoleplayEnabled),
    };
  } catch {
    return { apiOnline: false, aiRoleplayEnabled: false };
  }
}

export async function pushProgressToLocalApi(state: UserProgressState): Promise<boolean> {
  try {
    const res = await fetch(`/api/progress/${encodeURIComponent(state.profileId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function pullProgressFromLocalApi(
  profileId: string,
): Promise<UserProgressState | null> {
  try {
    const res = await fetch(`/api/progress/${encodeURIComponent(profileId)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || !data.progress) return null;
    return migrateImportedProgress(data.progress);
  } catch {
    return null;
  }
}
