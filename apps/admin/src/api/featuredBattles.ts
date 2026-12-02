import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryClient } from '@/utils/queryClient';
import { expectRows, unwrap } from './client';

interface Ref {
  id: string;
  name: string;
}

export interface FeaturedBattle {
  id: string;
  monthYear: string;
  createdAt: string;
  updatedAt: string;
  battle: {
    id: string;
    name: string;
    slug: string | null;
    event: (Ref & { league: Ref | null }) | null;
  } | null;
}

export const featuredBattleKeys = { all: ['featuredBattles'] as const };

export function currentMonthYear(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${month}`;
}

export function formatMonthYearLabel(monthYear: string): string {
  const [year, month] = monthYear.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return monthYear;
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export async function fetchFeaturedBattles(): Promise<FeaturedBattle[]> {
  const rows = unwrap(
    await supabase
      .from('featured_battles')
      .select(
        'id, month_year, created_at, updated_at, battle:battles(id, name, slug, event:events(id, name, league:leagues(id, name)))'
      )
      .order('month_year', { ascending: false })
  ) as unknown as {
    id: string;
    month_year: string;
    created_at: string;
    updated_at: string;
    battle: FeaturedBattle['battle'];
  }[];
  return rows.map((row) => ({
    id: row.id,
    monthYear: row.month_year,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    battle: row.battle,
  }));
}

export function useFeaturedBattles() {
  return useQuery({ queryKey: featuredBattleKeys.all, queryFn: fetchFeaturedBattles });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: featuredBattleKeys.all });

/** One featured battle per month: setting a month again replaces its battle. */
export function useSetFeaturedBattle() {
  return useMutation({
    mutationFn: async (input: { monthYear: string; battleId: string }) => {
      unwrap(
        await supabase
          .from('featured_battles')
          .upsert(
            { month_year: input.monthYear, battle_id: input.battleId },
            { onConflict: 'month_year' }
          )
          .select('id')
      );
    },
    onSuccess: invalidate,
  });
}

export function useDeleteFeaturedBattle() {
  return useMutation({
    mutationFn: async (id: string) => {
      expectRows(
        unwrap(await supabase.from('featured_battles').delete().eq('id', id).select('id')),
        'remove the featured battle'
      );
    },
    onSuccess: invalidate,
  });
}
