import { useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { useLoginStore, type CurrentUser } from '@/pages/Auth/store/useLogin';
import type { ProfileRow } from '@/types/database';
import { queryClient } from '@/utils/queryClient';

const ADMIN_ROLES = new Set(['admin', 'superadmin']);

/** The admin behind a session, or null when the session belongs to a non-admin. */
async function adminFromSession(session: Session | null): Promise<CurrentUser | null> {
  if (!session) {
    return null;
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, first_name, last_name, username, role')
    .eq('id', session.user.id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  const profile = data as Pick<
    ProfileRow,
    'id' | 'email' | 'first_name' | 'last_name' | 'username' | 'role'
  > | null;
  if (!profile || !ADMIN_ROLES.has(profile.role)) {
    return null;
  }
  const name = [profile.first_name, profile.last_name].filter(Boolean).join(' ').trim();
  return {
    id: profile.id,
    email: profile.email,
    name: name || profile.username,
    role: profile.role,
  };
}

/**
 * Signs in with email and password and lets only admins and superadmins in.
 * This is a convenience check; RLS is what actually guards the data.
 */
export async function signIn(email: string, password: string): Promise<CurrentUser> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    throw error;
  }
  const user = await adminFromSession(data.session);
  if (!user) {
    await supabase.auth.signOut();
    throw new Error('This account does not have access to the admin console.');
  }
  useLoginStore.getState().setCurrentUser(user);
  return user;
}

export async function signOut() {
  await supabase.auth.signOut();
  useLoginStore.getState().setCurrentUser(null);
  queryClient.clear();
}

/**
 * Restores the stored session once and follows sign-outs and token refreshes,
 * keeping `useLoginStore` in step. Mount it once, near the root.
 */
export function useAuthSession() {
  useEffect(() => {
    let active = true;
    const store = useLoginStore.getState();

    const apply = async (session: Session | null) => {
      try {
        const user = await adminFromSession(session);
        if (active) {
          store.setCurrentUser(user);
        }
      } catch {
        if (active) {
          store.setCurrentUser(null);
        }
      }
    };

    supabase.auth.getSession().then(({ data }) => apply(data.session));

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        store.setCurrentUser(null);
        queryClient.clear();
      } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        // Deferred: supabase-js must not be awaited inside this callback.
        setTimeout(() => void apply(session), 0);
      }
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
}
