import { useMutation, useQuery } from '@tanstack/react-query';
import { removeStoredImage } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import {
  champion,
  indexMatches,
  sameEmcees,
  type BracketEntrant,
  type BracketMatch,
  type Side,
} from '@/pages/Tournaments/lib/bracket';
import type {
  BattleType,
  TournamentEntrantRow,
  TournamentMatchRow,
  TournamentRow,
} from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  compact,
  containsPattern,
  expectRows,
  pageRange,
  resolveOrder,
  toPageInfo,
  unwrap,
  type ListParams,
  type Paginated,
} from './client';
import { emceeKeys } from './emcees';
import { imageColumns, type ImageChange } from './images';

interface NamedRef {
  id: string;
  name: string;
}

export interface Tournament {
  id: string;
  name: string;
  slug: string | null;
  type: BattleType;
  size: number;
  image: string | null;
  imageSource: string | null;
  isComplete: boolean;
  /** Tournaments run all year, so they record a year, not a day. */
  yearCommenced: number | null;
  league: NamedRef | null;
  createdAt: string;
}

export interface TournamentListItem extends Tournament {
  /** Aliases of the final's winning side, or null while undecided. */
  champion: string[] | null;
}

export interface TournamentInput {
  name: string;
  leagueId: string;
  type: BattleType;
  size: number;
  isComplete: boolean;
  yearCommenced: number | null;
}

export type TournamentSortBy = 'createdAt' | 'name';

export type TournamentListParams = ListParams<TournamentSortBy>;

export interface BoundBattle {
  id: string;
  name: string;
  winnerIds: string[];
}

export interface TournamentBracket {
  tournament: Tournament;
  matches: BracketMatch[];
  entrants: BracketEntrant[];
  /** Bound battles by id. */
  battles: Map<string, BoundBattle>;
  /** Entrant aliases by emcee id. */
  aliases: Map<string, string>;
}

export interface TournamentBattleOption {
  id: string;
  name: string;
  winnerIds: string[];
}

export const tournamentKeys = {
  all: ['tournaments'] as const,
  list: (params: TournamentListParams) => ['tournaments', 'list', params] as const,
  bracket: (id: string) => ['tournaments', 'bracket', id] as const,
  battleOptions: (emceeIds: string[], type: BattleType, current: string | null) =>
    ['tournaments', 'battle-options', [...emceeIds].sort(), type, current] as const,
};

type TournamentWithLeague = TournamentRow & { league: NamedRef | null };

const TOURNAMENT_SELECT = '*, league:leagues(id, name)';

const toTournament = (row: TournamentWithLeague): Tournament => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  type: row.type,
  size: row.size,
  image: row.image,
  imageSource: row.image_source,
  isComplete: row.is_complete,
  yearCommenced: row.year_commenced,
  league: row.league ?? null,
  createdAt: row.created_at,
});

const toMatch = (row: TournamentMatchRow): BracketMatch => ({
  round: row.round,
  position: row.position,
  battleId: row.battle_id,
  winnerSide: row.winner_side,
});

const toEntrant = (row: TournamentEntrantRow): BracketEntrant => ({
  emceeId: row.emcee_id,
  position: row.position,
  side: row.side,
  slot: row.slot,
});

async function fetchAliases(ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const rows = unwrap(
    await supabase
      .from('emcees')
      .select('id, alias')
      .in('id', [...new Set(ids)])
  ) as { id: string; alias: string }[];
  return new Map(rows.map((row) => [row.id, row.alias]));
}

async function fetchMatchesAndEntrants(ids: string[]) {
  if (ids.length === 0) {
    return { matches: [] as TournamentMatchRow[], entrants: [] as TournamentEntrantRow[] };
  }
  const [matches, entrants] = await Promise.all([
    supabase.from('tournament_matches').select('*').in('tournament_id', ids),
    supabase.from('tournament_entrants').select('*').in('tournament_id', ids),
  ]);
  return {
    matches: unwrap(matches) as TournamentMatchRow[],
    entrants: unwrap(entrants) as TournamentEntrantRow[],
  };
}

export async function fetchTournaments(
  params: TournamentListParams
): Promise<Paginated<TournamentListItem>> {
  const { page = 1, limit = 10, search } = params;
  const order = resolveOrder(params, { createdAt: 'created_at', name: 'name' }, 'name');
  let query = supabase.from('tournaments').select(TOURNAMENT_SELECT, { count: 'exact' });
  if (search?.trim()) {
    query = query.ilike('name', containsPattern(search));
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .range(...pageRange(page, limit));
  const tournaments = (unwrap({ data, error }) as unknown as TournamentWithLeague[]).map(
    toTournament
  );

  const { matches, entrants } = await fetchMatchesAndEntrants(tournaments.map((t) => t.id));
  const champions = new Map(
    tournaments.map((t) => [
      t.id,
      champion(
        indexMatches(matches.filter((m) => m.tournament_id === t.id).map(toMatch)),
        entrants.filter((e) => e.tournament_id === t.id).map(toEntrant),
        t.size
      ),
    ])
  );
  const aliases = await fetchAliases([...champions.values()].flatMap((ids) => ids ?? []));
  return {
    items: tournaments.map((t) => {
      const ids = champions.get(t.id);
      return { ...t, champion: ids ? ids.map((id) => aliases.get(id) ?? id) : null };
    }),
    pageInfo: toPageInfo(count ?? 0, page, limit),
  };
}

export function useTournamentsQuery(params: TournamentListParams) {
  return useQuery({
    queryKey: tournamentKeys.list(params),
    queryFn: () => fetchTournaments(params),
    placeholderData: (previous) => previous,
  });
}

type BattleWithEmcees = {
  id: string;
  name: string;
  battle_emcees: { emcee_id: string; is_winner: boolean }[];
};

const toBoundBattle = (row: BattleWithEmcees): BoundBattle => ({
  id: row.id,
  name: row.name,
  winnerIds: row.battle_emcees.filter((be) => be.is_winner).map((be) => be.emcee_id),
});

/** One tournament with its league, or null when it no longer exists. */
export async function fetchTournament(id: string): Promise<Tournament | null> {
  const row = unwrap(
    await supabase.from('tournaments').select(TOURNAMENT_SELECT).eq('id', id).maybeSingle()
  ) as unknown as TournamentWithLeague | null;
  return row ? toTournament(row) : null;
}

export function useTournamentQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...tournamentKeys.all, 'detail', id] as const,
    queryFn: () => fetchTournament(id),
    ...options,
  });
}

export async function fetchTournamentBracket(id: string): Promise<TournamentBracket | null> {
  const row = unwrap(
    await supabase.from('tournaments').select(TOURNAMENT_SELECT).eq('id', id).maybeSingle()
  ) as unknown as TournamentWithLeague | null;
  if (!row) return null;
  const { matches, entrants } = await fetchMatchesAndEntrants([id]);
  const battleIds = matches.flatMap((m) => (m.battle_id ? [m.battle_id] : []));
  const battleRows = battleIds.length
    ? (unwrap(
        await supabase
          .from('battles')
          .select('id, name, battle_emcees(emcee_id, is_winner)')
          .in('id', battleIds)
      ) as unknown as BattleWithEmcees[])
    : [];
  return {
    tournament: toTournament(row),
    matches: matches.map(toMatch),
    entrants: entrants.map(toEntrant),
    battles: new Map(battleRows.map((battle) => [battle.id, toBoundBattle(battle)])),
    aliases: await fetchAliases(entrants.map((e) => e.emcee_id)),
  };
}

export function useTournamentBracketQuery(id: string) {
  return useQuery({
    queryKey: tournamentKeys.bracket(id),
    queryFn: () => fetchTournamentBracket(id),
    enabled: Boolean(id),
  });
}

/**
 * Battles that can settle a match: the tournament's format, not promo, not a
 * later part, with exactly these emcees, and not bound to another match.
 */
export async function fetchTournamentBattleOptions(
  emceeIds: string[],
  type: BattleType,
  currentBattleId: string | null
): Promise<TournamentBattleOption[]> {
  if (emceeIds.length === 0) return [];
  const links = unwrap(
    await supabase.from('battle_emcees').select('battle_id').eq('emcee_id', emceeIds[0])
  ) as { battle_id: string }[];
  const candidateIds = [...new Set(links.map((link) => link.battle_id))];
  if (candidateIds.length === 0) return [];
  const rows = unwrap(
    await supabase
      .from('battles')
      .select('id, name, battle_emcees(emcee_id, is_winner)')
      .in('id', candidateIds)
      .eq('type', type)
      .eq('promo', false)
      .is('part_of', null)
      .order('name')
  ) as unknown as BattleWithEmcees[];
  const fitting = rows.filter((row) =>
    sameEmcees(
      row.battle_emcees.map((be) => be.emcee_id),
      emceeIds
    )
  );
  if (fitting.length === 0) return [];
  const bound = unwrap(
    await supabase
      .from('tournament_matches')
      .select('battle_id')
      .in(
        'battle_id',
        fitting.map((row) => row.id)
      )
  ) as { battle_id: string }[];
  const taken = new Set(bound.map((row) => row.battle_id));
  return fitting
    .filter((row) => row.id === currentBattleId || !taken.has(row.id))
    .map(toBoundBattle);
}

export function useTournamentBattleOptionsQuery(
  emceeIds: string[],
  type: BattleType,
  currentBattleId: string | null,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: tournamentKeys.battleOptions(emceeIds, type, currentBattleId),
    queryFn: () => fetchTournamentBattleOptions(emceeIds, type, currentBattleId),
    ...options,
  });
}

/** Results, names and deletions also change the entrants' accolades (database triggers). */
const invalidate = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: tournamentKeys.all }),
    queryClient.invalidateQueries({ queryKey: emceeKeys.all }),
  ]);

export interface SaveTournamentVariables {
  id?: string;
  input: Partial<TournamentInput>;
  image?: ImageChange;
  currentName?: string;
  currentImage?: string | null;
}

export async function saveTournament({
  id,
  input,
  image,
  currentName,
  currentImage,
}: SaveTournamentVariables) {
  const imageValues = await imageColumns(image, 'tournament', input.name ?? currentName ?? '');
  const values = compact({
    name: input.name?.trim(),
    league_id: input.leagueId,
    // Format and bracket size are fixed once the tournament exists.
    type: id ? undefined : input.type,
    size: id ? undefined : input.size,
    is_complete: input.isComplete,
    year_commenced: input.yearCommenced,
    ...imageValues,
  });
  if (id) {
    const [row] = expectRows(
      unwrap(
        await supabase.from('tournaments').update(values).eq('id', id).select(TOURNAMENT_SELECT)
      ),
      'update the tournament'
    );
    if (imageValues && imageValues.image !== currentImage) {
      void removeStoredImage(currentImage);
    }
    return toTournament(row as unknown as TournamentWithLeague);
  }
  return toTournament(
    unwrap(
      await supabase.from('tournaments').insert(values).select(TOURNAMENT_SELECT).single()
    ) as unknown as TournamentWithLeague
  );
}

export function useSaveTournament() {
  return useMutation({ mutationFn: saveTournament, onSuccess: invalidate });
}

export async function deleteTournament(id: string) {
  const rows = expectRows(
    unwrap(await supabase.from('tournaments').delete().eq('id', id).select('id, image')),
    'delete the tournament'
  );
  void removeStoredImage(rows[0].image);
}

export function useDeleteTournament() {
  return useMutation({ mutationFn: deleteTournament, onSuccess: invalidate });
}

export interface SaveTournamentMatchVariables {
  tournamentId: string;
  round: number;
  position: number;
  /** Opening round only; later sides come from the winners. */
  side1?: string[];
  side2?: string[];
  battleId: string | null;
  winnerSide: Side | null;
}

export async function saveTournamentMatch(variables: SaveTournamentMatchVariables) {
  unwrap(
    await supabase.rpc('set_tournament_match', {
      p_tournament_id: variables.tournamentId,
      p_round: variables.round,
      p_position: variables.position,
      p_side1: variables.round === 1 ? (variables.side1 ?? []) : [],
      p_side2: variables.round === 1 ? (variables.side2 ?? []) : [],
      p_battle_id: variables.battleId,
      p_winner_side: variables.winnerSide,
    })
  );
}

export function useSaveTournamentMatch() {
  return useMutation({ mutationFn: saveTournamentMatch, onSuccess: invalidate });
}
