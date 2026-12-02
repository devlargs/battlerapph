import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { unwrap } from './client';

export interface CollectionImageStats {
  collection: string;
  total: number;
  withImage: number;
  inStorage: number;
}

/** Per collection: rows, rows with a picture, and pictures already in Supabase Storage. */
export async function fetchDevStats(): Promise<CollectionImageStats[]> {
  const rows = unwrap(await supabase.rpc('admin_dev_stats')) as {
    collection: string;
    total: number;
    with_image: number;
    in_storage: number;
  }[];
  return rows.map((row) => ({
    collection: row.collection,
    total: Number(row.total),
    withImage: Number(row.with_image),
    inStorage: Number(row.in_storage),
  }));
}

export function useDevStatsQuery() {
  return useQuery({ queryKey: ['devStats'], queryFn: fetchDevStats });
}
