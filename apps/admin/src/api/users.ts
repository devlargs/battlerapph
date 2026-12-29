import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { ProfileRow, UserRole } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  compact,
  expectRows,
  invokeFunction,
  pageRange,
  quotedContainsPattern,
  text,
  toPageInfo,
  unwrap,
  type ListParams,
  type Paginated,
} from './client';
import { applySavedRecord, listFields } from './listCache';

export const USER_ROLES: UserRole[] = ['user', 'admin', 'superadmin'];

export interface User {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  emailAddress: string;
  image: string | null;
  role: UserRole;
  createdAt: string;
  /** When the account was blocked; null when it is not. */
  blockedAt: string | null;
}

export const userKeys = {
  all: ['users'] as const,
  list: (params: ListParams) => ['users', 'list', params] as const,
};

const toUser = (row: ProfileRow): User => ({
  id: row.id,
  username: row.username,
  firstName: row.first_name,
  lastName: row.last_name,
  emailAddress: row.email,
  image: row.image,
  role: row.role,
  createdAt: row.created_at,
  blockedAt: row.blocked_at,
});

/** Profiles, newest first. Admins can read every profile. */
export async function fetchUsers(params: ListParams): Promise<Paginated<User>> {
  const { page = 1, limit = 10, search } = params;
  let query = supabase.from('profiles').select('*', { count: 'exact' });
  if (search?.trim()) {
    const pattern = quotedContainsPattern(search);
    query = query.or(
      `email.ilike.${pattern},username.ilike.${pattern},first_name.ilike.${pattern},last_name.ilike.${pattern}`
    );
  }
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as ProfileRow[];
  return { items: rows.map(toUser), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useUsersQuery(params: ListParams) {
  return useQuery({ queryKey: userKeys.list(params), queryFn: () => fetchUsers(params) });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: userKeys.all });

const userListFields = (params: ListParams) =>
  listFields<User>(params, ['emailAddress', 'username', 'firstName', 'lastName']);

export interface CreateUserInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  username?: string;
}

/** Creates the auth user through the `admin-users` edge function (superadmin only). */
export function useCreateUser() {
  return useMutation({
    mutationFn: async ({ username, ...input }: CreateUserInput) => {
      const { user } = await invokeFunction<{ user: { id: string } }>('admin-users', {
        action: 'create',
        ...input,
        email: input.email.trim(),
      });
      if (username?.trim()) {
        unwrap(
          await supabase.from('profiles').update({ username: username.trim() }).eq('id', user.id)
        );
      }
      return user.id;
    },
    onSuccess: invalidate,
  });
}

export interface UpdateUserInput {
  username?: string;
  firstName?: string | null;
  lastName?: string | null;
  role?: UserRole;
}

/** Profile edits. RLS lets a superadmin edit anyone; nobody changes their own role. */
export function useUpdateUser() {
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UpdateUserInput }) => {
      const values = compact({
        username: input.username?.trim(),
        first_name: text(input.firstName),
        last_name: text(input.lastName),
        role: input.role,
      });
      const [row] = expectRows(
        unwrap(await supabase.from('profiles').update(values).eq('id', id).select('*')),
        'update the user'
      );
      return toUser(row as ProfileRow);
    },
    onSuccess: (user) => applySavedRecord(userKeys.all, user, userListFields),
  });
}

export function useDeleteUser() {
  return useMutation({
    mutationFn: (userId: string) =>
      invokeFunction<{ success: boolean }>('admin-users', { action: 'delete', userId }),
    onSuccess: invalidate,
  });
}

/**
 * Blocks or unblocks another account. Blocking ends all its sessions at once and
 * refuses every sign-in. Superadmins may target anyone else; admins only `user`
 * accounts (the database enforces it).
 */
export function useSetUserBlocked() {
  return useMutation({
    mutationFn: async ({ userId, blocked }: { userId: string; blocked: boolean }) => {
      const { error } = await supabase.rpc('set_user_blocked', {
        p_user_id: userId,
        p_blocked: blocked,
      });
      if (error) {
        throw error;
      }
    },
    onSuccess: invalidate,
  });
}

/**
 * Sets another account's password through the `admin-users` edge function.
 * Superadmins may target anyone else; admins only `user` accounts.
 */
export function useSetUserPassword() {
  return useMutation({
    mutationFn: ({ userId, password }: { userId: string; password: string }) =>
      invokeFunction<{ success: boolean }>('admin-users', {
        action: 'set-password',
        userId,
        password,
      }),
  });
}

/**
 * Sets the signed-in account's own password through its session, which stays
 * signed in. Takes no user id, so it can never reach another account.
 */
export function useSetOwnPassword() {
  return useMutation({
    mutationFn: async (password: string) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        throw error;
      }
    },
  });
}
