import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { SiteSettingRow, SiteSettingsType } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import { expectRows, unwrap } from './client';

export interface SiteSetting {
  id: string;
  type: SiteSettingsType;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export const SITE_SETTINGS_TYPES: SiteSettingsType[] = [
  'PRIVACY_POLICY',
  'TERMS_AND_CONDITIONS',
  'COPYRIGHT_DISCLAIMER',
  'ABOUT',
];

export const siteSettingKeys = { all: ['siteSettings'] as const };

export async function fetchSiteSettings(): Promise<SiteSetting[]> {
  const rows = unwrap(
    await supabase.from('site_settings').select('*').order('type', { ascending: true })
  ) as SiteSettingRow[];
  return rows.map((row) => ({
    id: row.id,
    type: row.type,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export function useSiteSettingsQuery() {
  return useQuery({ queryKey: siteSettingKeys.all, queryFn: fetchSiteSettings });
}

export function useUpdateSiteSetting() {
  return useMutation({
    mutationFn: async ({ id, content }: { id: string; content: string }) => {
      expectRows(
        unwrap(await supabase.from('site_settings').update({ content }).eq('id', id).select('id')),
        'update the site setting'
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: siteSettingKeys.all }),
  });
}
