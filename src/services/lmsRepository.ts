import { INITIAL_DEMO_STATE } from '../data/demoData';
import type { LmsState, UserProfile } from '../types/lms';

const STORAGE_KEY = 'eduplatform_demo_state_v1';
const SESSION_KEY = 'eduplatform_demo_session_v1';

/**
 * Kontrak Repositori Data EduPlatform.
 * Lapisan ini memisahkan antarmuka React dari sumber data sehingga
 * integrasi masa depan dengan Supabase Auth & PostgreSQL dapat dilakukan
 * hanya dengan mengganti implementasi ILmsRepository ini.
 */
export interface ILmsRepository {
  readonly mode: 'demo' | 'supabase';
  loadState(): LmsState;
  saveState(state: LmsState): void;
  resetDemoState(): LmsState;
  loadSessionUserId(): string | null;
  saveSessionUserId(userId: string | null): void;
}

export interface SupabaseReadinessMetadata {
  tables: readonly string[];
  authFlow: string;
  envKeysRequired: readonly string[];
  notes: string;
}

export const SUPABASE_INTEGRATION_BLUEPRINT: SupabaseReadinessMetadata = {
  tables: [
    'profiles',
    'courses',
    'modules',
    'lessons',
    'quizzes',
    'quiz_questions',
    'enrollments',
    'quiz_attempts',
  ],
  authFlow: 'Supabase Auth (Email/Password & PKCE) dengan peran di tabel public.profiles',
  envKeysRequired: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
  notes:
    'Prototipe saat ini berjalan menggunakan DemoLmsRepository lokal tanpa autentikasi produksi palsu atau kunci API di kode frontend.',
};

function cloneState(state: LmsState): LmsState {
  return JSON.parse(JSON.stringify(state)) as LmsState;
}

export class DemoLmsRepository implements ILmsRepository {
  readonly mode = 'demo' as const;

  loadState(): LmsState {
    if (typeof window === 'undefined') {
      return cloneState(INITIAL_DEMO_STATE);
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = cloneState(INITIAL_DEMO_STATE);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as LmsState;
      if (!parsed || !Array.isArray(parsed.courses) || !Array.isArray(parsed.users)) {
        return cloneState(INITIAL_DEMO_STATE);
      }
      return parsed;
    } catch {
      return cloneState(INITIAL_DEMO_STATE);
    }
  }

  saveState(state: LmsState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }

  resetDemoState(): LmsState {
    const seeded = cloneState(INITIAL_DEMO_STATE);
    this.saveState(seeded);
    return seeded;
  }

  loadSessionUserId(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  }

  saveSessionUserId(userId: string | null): void {
    if (typeof window === 'undefined') return;
    try {
      if (userId) {
        window.localStorage.setItem(SESSION_KEY, userId);
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Abaikan kegagalan akses localStorage
    }
  }
}

export function findDemoAccountByEmail(
  users: UserProfile[],
  email: string,
  role: 'admin' | 'student'
): UserProfile | undefined {
  const normalized = email.trim().toLowerCase();
  return users.find(
    (u) => u.email.toLowerCase() === normalized && u.role === role
  );
}

export const lmsRepository: ILmsRepository = new DemoLmsRepository();
