import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test-utils';
import { useTournament } from '../store/useTournament';
import { TournamentFormDrawer } from './TournamentFormDrawer';

vi.mock('@/api/tournaments', () => ({
  useSaveTournament: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/components/@lib/select/LeagueSelect/LeagueSelect', () => ({
  LeagueSelect: () => null,
}));

describe('TournamentFormDrawer', () => {
  it('offers format and bracket size when creating', async () => {
    useTournament.setState({ openDrawer: true, drawerType: 'create' });
    render(<TournamentFormDrawer />);
    await screen.findByRole('button', { name: 'Create Tournament' });
    expect(screen.getByText('Format')).toBeInTheDocument();
    expect(screen.getByText('Bracket size')).toBeInTheDocument();
  });

  it('hides format and bracket size when editing', async () => {
    useTournament.setState({
      openDrawer: true,
      drawerType: 'update',
      updateTournamentFormValues: {
        id: 'trn_1',
        name: 'Isabuhay 2026',
        league: 'leg_1',
        type: 'ONE_VS_ONE',
        size: 16,
        imageSource: '',
        isComplete: false,
        yearCommenced: 2026,
      },
    });
    render(<TournamentFormDrawer />);
    await screen.findByRole('button', { name: 'Update Tournament' });
    expect(screen.getByDisplayValue('Isabuhay 2026')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Year commenced' })).toHaveTextContent('2026');
    expect(screen.queryByText('Format')).not.toBeInTheDocument();
    expect(screen.queryByText('Bracket size')).not.toBeInTheDocument();
  });
});
