import { isAccountBlockedResponse } from '@battlerapph/utils';
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // eslint-disable-next-line no-console
  console.warn('VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set (see .env.example).');
}

/** Signs a blocked admin out of an open console: the database refuses all their requests. */
const fetchUnlessBlocked: typeof fetch = async (input, init) => {
  const response = await fetch(input, init);
  if (await isAccountBlockedResponse(response)) {
    void supabase.auth.signOut({ scope: 'local' });
  }
  return response;
};

/**
 * The one Supabase client of the admin console. The session lives in localStorage
 * and refreshes itself; Row Level Security decides what the signed-in admin may do.
 */
export const supabase = createClient(
  url || 'http://127.0.0.1:54321',
  anonKey || 'missing-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: 'battlerapph-admin-auth',
    },
    global: { fetch: fetchUnlessBlocked },
  }
);

/** Public bucket every entity picture is uploaded to. */
export const IMAGES_BUCKET = 'images';

/** Private bucket of the pictures fans send with an avatar suggestion. */
export const SUGGESTIONS_BUCKET = 'suggestions';
