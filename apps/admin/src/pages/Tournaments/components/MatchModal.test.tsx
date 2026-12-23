import { describe, expect, it, vi } from 'vitest';
import type { TournamentBracket } from '@/api/tournaments';
import { render, screen } from '@/test-utils';
import { matchTitle, type BracketMatch } from '../lib/bracket';
import { MatchModal } from './MatchModal';

vi.mock('@/api/tournaments', () => ({
  useSaveTournamentMatch: () => ({ mutate: vi.fn(), isPending: false }),
  useTournamentBattleOptionsQuery: () => ({ data: [], isFetching: false }),
}));

vi.mock('@/api/emcees', () => ({
  useEmceesByIdsQuery: () => ({ data: [] }),
}));

vi.mock('@/components/@lib/select/EmceeSingleSelect', () => ({
  EmceeSingleSelect: () => null,
}));

const match = (round: number, position: number, patch: Partial<BracketMatch> = {}) => ({
  round,
  position,
  battleId: null,
  winnerSide: null,
  ...patch,
});

const bracket = (finalWinner: 1 | 2 | null): TournamentBracket => ({
  tournament: {
    id: 'trn_1',
    name: 'Cup',
    slug: 'cup',
    type: 'ONE_VS_ONE',
    size: 4,
    image: null,
    imageSource: null,
    isComplete: false,
    yearCommenced: null,
    league: null,
    createdAt: '',
  },
  matches: [
    match(1, 1, { winnerSide: 1 }),
    match(1, 2, { winnerSide: 2 }),
    match(2, 1, { winnerSide: finalWinner }),
  ],
  entrants: [
    { emceeId: 'a', position: 1, side: 1, slot: 0 },
    { emceeId: 'b', position: 1, side: 2, slot: 0 },
    { emceeId: 'c', position: 2, side: 1, slot: 0 },
    { emceeId: 'd', position: 2, side: 2, slot: 0 },
  ],
  battles: new Map(),
  aliases: new Map([
    ['a', 'Shehyee'],
    ['b', 'Bagsik'],
    ['c', 'Slockone'],
    ['d', 'Kregga'],
  ]),
});

describe('MatchModal', () => {
  it('opens a match read-only once the next round has a winner', async () => {
    render(<MatchModal bracket={bracket(1)} round={1} position={1} onClose={() => undefined} />);
    expect(await screen.findByText('Locked')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save match' })).not.toBeInTheDocument();
  });

  it('lets an open match be saved and shows advanced sides in later rounds', async () => {
    render(<MatchModal bracket={bracket(null)} round={2} position={1} onClose={() => undefined} />);
    expect(await screen.findByRole('button', { name: 'Save match' })).toBeInTheDocument();
    expect(screen.queryByText('Locked')).not.toBeInTheDocument();
    expect(screen.getAllByText('Shehyee').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Kregga').length).toBeGreaterThan(0);
  });

  it('titles a match by its half of the bracket and names sides Top and Bottom', async () => {
    expect(matchTitle(1, 6, 16)).toBe('Right bracket · Elimination · Match 6');
    expect(matchTitle(2, 1, 16)).toBe('Left bracket · Quarterfinals · Match 1');
    expect(matchTitle(4, 1, 16)).toBe('Finals');
    render(<MatchModal bracket={bracket(null)} round={1} position={2} onClose={() => undefined} />);
    expect(await screen.findByText('Right bracket · Semifinals · Match 2')).toBeInTheDocument();
    expect(screen.getByText('Top')).toBeInTheDocument();
    expect(screen.getByText('Bottom')).toBeInTheDocument();
  });
});
