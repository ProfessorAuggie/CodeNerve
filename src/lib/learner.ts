import { projectUrl, publishableKey } from './productionProject';
import type { AssignedTest } from '../types';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Public browser configuration. Only the canonical site defaults to the live
// database. Local builds, forks and previews need their own explicit settings.
const live = typeof window !== 'undefined' && window.location.origin === 'https://codenerve.vercel.app';
const url = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_URL ||
  (live ? projectUrl : '');
const key = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_PUBLISHABLE_KEY ||
  (live ? publishableKey : '');
export const learnerEnabled = Boolean(url && key);
type CodeNerveDatabase = {
  public: {
    Tables: {
      codenerve_faculty_tests: {
        Row: { id: string; owner_id: string; created_at: string; payload: AssignedTest };
        Insert: { id: string; payload: AssignedTest };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: { codenerve_is_admin: { Args: Record<never, never>; Returns: boolean } };
  };
};
let client: SupabaseClient<CodeNerveDatabase> | undefined;

// Bound both provider checks and SDK calls. Preserve caller cancellation.
async function request(input: RequestInfo | URL, init: RequestInit = {}) {
  const controller = new AbortController();
  const stop = () => controller.abort();
  const timer = setTimeout(stop, 12000);
  if (init.signal?.aborted) stop();
  else init.signal?.addEventListener('abort', stop, { once: true });
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener('abort', stop);
  }
}

export function learnerClient() {
  if (!learnerEnabled) throw new Error('Missing CodeNerve project configuration');
  return client ??= createClient<CodeNerveDatabase>(url, key, {
    auth: { storageKey: 'codenerve:auth:' + new URL(url).hostname, detectSessionInUrl: false },
    global: { fetch: request },
  });
}

export type EmailAvailability = 'available' | 'signin-only' | 'disabled' | 'unconfigured' | 'offline';

// Existing sessions can still sync while new sign-ins are unavailable.
export async function emailAvailability(signal: AbortSignal): Promise<EmailAvailability> {
  if (!learnerEnabled) return 'unconfigured';
  try {
    const response = await request(new URL('/auth/v1/settings', url), {
      headers: { apikey: key }, signal, cache: 'no-store',
    });
    if (!response.ok) return 'offline';
    const settings = await response.json();
    if (settings.external?.email === false) return 'disabled';
    if (settings.external?.email !== true) return 'offline';
    return settings.disable_signup === true ? 'signin-only' : 'available';
  } catch {
    return 'offline';
  }
}
