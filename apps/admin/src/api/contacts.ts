import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { ContactRow } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  expectRows,
  pageRange,
  resolveOrder,
  toPageInfo,
  unwrap,
  type ListParams,
  type Paginated,
} from './client';
import { applySavedRecord, listFields } from './listCache';

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  concern: string;
  archived: boolean;
  ipAddress: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ContactSortBy = 'createdAt' | 'firstName' | 'lastName' | 'emailAddress' | 'archived';

export interface ContactListParams extends ListParams<ContactSortBy> {
  archived?: boolean;
}

export const contactKeys = {
  all: ['contacts'] as const,
  list: (params: ContactListParams) => ['contacts', 'list', params] as const,
};

const toContact = (row: ContactRow): Contact => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  emailAddress: row.email,
  concern: row.concern,
  archived: row.archived,
  ipAddress: row.ip_address,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export async function fetchContacts(params: ContactListParams): Promise<Paginated<Contact>> {
  const { page = 1, limit = 10, archived } = params;
  const order = resolveOrder(params, {
    createdAt: 'created_at',
    firstName: 'first_name',
    lastName: 'last_name',
    emailAddress: 'email',
    archived: 'archived',
  });
  let query = supabase.from('contacts').select('*', { count: 'exact' });
  if (archived !== undefined) {
    query = query.eq('archived', archived);
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as ContactRow[];
  return { items: rows.map(toContact), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useContactsQuery(params: ContactListParams) {
  return useQuery({ queryKey: contactKeys.list(params), queryFn: () => fetchContacts(params) });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: contactKeys.all });

const contactListFields = (params: ContactListParams) =>
  listFields<Contact>(params, [], { archived: 'archived' });

/** Archives a contact (the API's archiveContact only ever set it to true). */
export function useArchiveContact() {
  return useMutation({
    mutationFn: async ({ id, archived = true }: { id: string; archived?: boolean }) => {
      const [row] = expectRows(
        unwrap(await supabase.from('contacts').update({ archived }).eq('id', id).select('*')),
        'archive the contact'
      );
      return toContact(row as ContactRow);
    },
    onSuccess: (contact) => applySavedRecord(contactKeys.all, contact, contactListFields),
  });
}

export function useDeleteContact() {
  return useMutation({
    mutationFn: async (id: string) => {
      expectRows(
        unwrap(await supabase.from('contacts').delete().eq('id', id).select('id')),
        'delete the contact'
      );
    },
    onSuccess: invalidate,
  });
}
