import { createClient } from '@supabase/supabase-js';

// Public browser configuration. Only the canonical site defaults to the live
// database. Local builds, forks and previews need their own explicit settings.
const live = typeof window !== 'undefined' && window.location.origin === 'https://codenerve.vercel.app';
const url = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_URL ||
  (live ? 'https://qscgzxvlidgpgojhiqod.supabase.co' : '');
const key = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_PUBLISHABLE_KEY ||
  (live ? 'sb_publishable_nZPKZkMj1N-1P8pk4qun-A_W2rrvxVQ' : '');
export const learnerEnabled = Boolean(url && key);
let client: ReturnType<typeof createClient> | undefined;

export function learnerClient() {
  if (!url || !key) throw new Error('Missing CodeNerve project configuration');
  return client ??= createClient(url, key, {
    auth: { storageKey: 'codenerve:auth:' + new URL(url).hostname, detectSessionInUrl: false },
  });
}

// Check the hosted provider before offering an email flow. Existing sessions
// can still sync while new sign-ins are unavailable.
export async function emailAvailable(signal: AbortSignal): Promise<boolean> {
  if (!learnerEnabled) return false;
  try {
    const response = await fetch(new URL('/auth/v1/settings', url), {
      headers: { apikey: key }, signal, cache: 'no-store',
    });
    if (!response.ok) return false;
    const settings = await response.json();
    return settings.external?.email === true;
  } catch {
    return false;
  }
}
