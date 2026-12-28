import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_PUBLISHABLE_KEY;
export const learnerEnabled = Boolean(url && key);
let client: ReturnType<typeof createClient> | undefined;

export function learnerClient() {
  if (!url || !key) throw new Error('Missing CodeNerve project configuration');
  return client ??= createClient(url, key, {
    auth: { storageKey: 'codenerve:auth:' + new URL(url).hostname, detectSessionInUrl: false },
  });
}
