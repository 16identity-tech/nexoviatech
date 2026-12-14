import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/* Supabase renamed its browser key in late 2026:
 *   old — "anon"  JWT, starts eyJ…           (legacy, retired early 2027)
 *   new — "publishable", starts sb_publishable_…
 * Both work with supabase-js, so accept either variable name.
 *
 * Never use a secret key (sb_secret_… or the old service_role) here.
 * It bypasses row-level security and this code runs in the browser.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(url && key);

if (typeof window !== 'undefined' && key?.startsWith('sb_secret_')) {
  // loud, because this would hand every visitor full database access
  console.error(
    '[nexovia] A Supabase SECRET key is set as the public key. Replace it with the ' +
    'publishable key (sb_publishable_…) immediately and rotate the secret in Supabase.'
  );
}

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!hasSupabase) throw new Error('Supabase is not configured');
  if (!client) client = createClient(url!, key!);
  return client;
}
