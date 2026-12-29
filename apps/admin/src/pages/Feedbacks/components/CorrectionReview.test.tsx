import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';

import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import type { Feedback } from '@/api/feedbacks';
import { CorrectionReview, type CorrectionKind } from './CorrectionReview';

const updateStatus = vi.fn();
const acceptFeedback = vi.fn();
const venueCorrection = vi.hoisted(() => ({ data: null as unknown }));

vi.mock('@mantine/modals', () => ({
  modals: { openConfirmModal: vi.fn() },
}));

vi.mock('@/api/venueCorrections', () => ({
  useVenueCorrectionQuery: () => ({ isLoading: false, data: venueCorrection.data }),
}));

vi.mock('../lib/acceptFeedback', () => ({
  acceptSummary: () => 'What changes.',
  useAcceptFeedback: () => ({ mutateAsync: acceptFeedback, isPending: false }),
}));

vi.mock('@/api/battles', () => ({
  useJudgeNamesQuery: () => ({ isLoading: false, data: new Map([['jdg_1', 'Boss Toyo']]) }),
  useBattleQuery: () => ({
    isLoading: false,
    data: {
      name: 'Abra & Loonie vs Shehyee & Smugglaz',
      type: 'TWO_VS_TWO',
      promo: false,
      youtubeId: 'abcdefghijk',
      youtubeVideoUrls: ['https://www.youtube.com/watch?v=abcdefghijk'],
      event: {
        id: 'evt_1',
        name: 'Dos Por Dos',
        date: '2012-07-06T12:00:00Z',
        league: { id: 'lea_1', name: 'FlipTop' },
      },
      judging: [{ judgeId: 'jdg_1', content: 'Close one', votedFor: ['e3', 'e4'] }],
      winners: [
        { id: 'e3', alias: 'Shehyee' },
        { id: 'e4', alias: 'Smugglaz' },
      ],
      emcees: [
        { id: 'e1', alias: 'Abra' },
        { id: 'e2', alias: 'Loonie' },
        { id: 'e3', alias: 'Shehyee' },
        { id: 'e4', alias: 'Smugglaz' },
      ],
    },
  }),
}));

vi.mock('@/api/emcees', () => ({
  useEmceeQuery: () => ({ isLoading: false, data: { id: 'emc_1', alias: 'Batas' } }),
  useEmceeHistoryQuery: () => ({
    isLoading: false,
    isError: false,
    data: [
      {
        name: 'Batas vs Sinio',
        type: 'ONE_VS_ONE',
        promo: false,
        winners: [{ _id: 'emc_2' }],
        event: { name: 'Ahon 4', date: '2013-11-08T16:00:00Z', league: { name: 'FlipTop' } },
      },
    ],
  }),
}));

vi.mock('@/api/events', () => ({
  useEventQuery: () => ({
    isLoading: false,
    data: {
      id: 'evt_2',
      name: 'Ahon 13',
      date: '2012-07-07T12:00:00Z',
      image: null,
      imageSource: null,
      league: { id: 'lea_1', name: 'FlipTop' },
      location: null,
    },
  }),
}));

vi.mock('@/api/tournaments', () => ({
  useTournamentQuery: () => ({
    isLoading: false,
    data: {
      id: 'trn_1',
      name: 'Isabuhay 2026',
      type: 'ONE_VS_ONE',
      size: 16,
      yearCommenced: null,
      isComplete: false,
      image: null,
      imageSource: null,
      league: { id: 'lea_1', name: 'FlipTop' },
    },
  }),
}));

vi.mock('@/api/locations', () => ({
  useLocationQuery: () => ({
    isLoading: false,
    data: {
      id: 'loc_1',
      name: 'Tondo Covered Court',
      region: 'NCR',
      province: 'Metro Manila',
      address: '12 Rizal St, Tondo',
      email: null,
      phone: null,
      image: null,
      imageSource: null,
      googleEmbedUrl: null,
    },
  }),
}));

vi.mock('@/api/leagues', () => ({
  useLeagueQuery: () => ({
    isLoading: false,
    data: {
      id: 'leg_1',
      name: 'FlipTop',
      about: null,
      website: null,
      facebook: null,
      instagram: null,
      twitter: null,
      image: null,
      imageSource: null,
      founders: [{ id: 'fnd_1', alias: 'Anygma' }],
    },
  }),
}));

vi.mock('@/api/feedbacks', () => ({
  useUpdateFeedbackStatus: () => ({ mutateAsync: updateStatus, isPending: false }),
}));

const feedback = {
  id: 'fdb_1',
  page: 'battle',
  pageId: 'btl_1',
  field: 'matchup',
  status: 'pending',
  content: '<b>Loonie</b> was not in this battle',
} as unknown as Feedback;

const renderReview = (overrides: Partial<Feedback> = {}, kind: CorrectionKind = 'matchup') =>
  render(
    <MantineProvider>
      <CorrectionReview kind={kind} feedback={{ ...feedback, ...overrides }} onDone={() => {}} />
    </MantineProvider>
  );

describe('CorrectionReview', () => {
  it('shows the lineup and the suggestion as plain text', () => {
    renderReview();
    expect(
      screen.getByText('Abra & Loonie vs Shehyee & Smugglaz', { selector: 'div' })
    ).toBeInTheDocument();
    expect(screen.getByText('<b>Loonie</b> was not in this battle')).toBeInTheDocument();
  });

  it('approves only the status, after confirming', async () => {
    renderReview();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const options = vi.mocked(modals.openConfirmModal).mock.calls[0][0];
    await options.onConfirm?.();
    expect(updateStatus).toHaveBeenCalledWith({ id: 'fdb_1', status: 'approved' });
  });

  it('offers no approve once reviewed', () => {
    renderReview({ status: 'approved' } as Partial<Feedback>);
    expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull();
  });

  it('shows the battle facts next to a facts correction', () => {
    renderReview(
      { field: 'facts', content: 'Date: It was Jul 07, 2012' } as Partial<Feedback>,
      'facts'
    );
    expect(screen.getByText('Battle facts correction')).toBeInTheDocument();
    const facts = screen.getByText(/Event: Dos Por Dos/, { selector: 'div' });
    expect(facts.textContent).toContain('Date: Jul 06, 2012');
    expect(facts.textContent).toContain('Winner: Shehyee, Smugglaz');
    expect(facts.textContent).toContain('Judges: Boss Toyo (voted for Shehyee, Smugglaz)');
    expect(screen.getByText('Date: It was Jul 07, 2012')).toBeInTheDocument();
  });

  it('shows the event facts next to an event correction and approves only the status', async () => {
    renderReview(
      { page: 'event', pageId: 'evt_2', field: 'facts', content: 'Venue: Tondo' },
      'event'
    );
    expect(screen.getByText('Event correction')).toBeInTheDocument();
    expect(screen.getByText('Ahon 13', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText(/Venue: Not recorded/)).toBeInTheDocument();
    expect(screen.getByText('Venue: Tondo')).toBeInTheDocument();
    vi.mocked(modals.openConfirmModal).mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const options = vi.mocked(modals.openConfirmModal).mock.calls[0][0];
    updateStatus.mockClear();
    await options.onConfirm?.();
    expect(updateStatus).toHaveBeenCalledWith({ id: 'fdb_1', status: 'approved' });
  });

  it('applies the suggested date of an event correction, or only approves it', async () => {
    const date = { page: 'event', pageId: 'evt_2', field: 'facts' } as const;
    renderReview({ ...date, content: 'Date: June 26, 2022' }, 'event');
    vi.mocked(modals.openConfirmModal).mockClear();
    updateStatus.mockClear();

    fireEvent.click(screen.getByRole('button', { name: 'Apply and approve' }));
    const apply = vi.mocked(modals.openConfirmModal).mock.calls[0][0];
    const { container } = render(<MantineProvider>{apply.children}</MantineProvider>);
    expect(container).toHaveTextContent('Ahon 13 changes from Jul 07, 2012 to Jun 26, 2022');
    await apply.onConfirm?.();
    expect(acceptFeedback).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'fdb_1', content: 'Date: June 26, 2022' })
    );
    expect(updateStatus).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Approve only' }));
    await vi.mocked(modals.openConfirmModal).mock.calls[1][0].onConfirm?.();
    expect(updateStatus).toHaveBeenCalledWith({ id: 'fdb_1', status: 'approved' });
    expect(acceptFeedback).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['event', 'event'],
    ['battle', 'facts'],
  ] as const)(
    'applies the known venue of a %s correction, or only approves it',
    async (page, kind) => {
      venueCorrection.data = { to: { id: 'loc_2', name: 'Tiu Theater' } };
      renderReview({ page, field: 'facts', content: 'Venue: Tiu Theater' }, kind);
      vi.mocked(modals.openConfirmModal).mockClear();
      acceptFeedback.mockClear();
      fireEvent.click(screen.getByRole('button', { name: 'Apply and approve' }));
      await vi.mocked(modals.openConfirmModal).mock.calls[0][0].onConfirm?.();
      expect(acceptFeedback).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'fdb_1', venue: venueCorrection.data })
      );
      expect(screen.getByRole('button', { name: 'Approve only' })).toBeInTheDocument();
      venueCorrection.data = null;
    }
  );

  it.each(['Date: sometime in 2022', 'Date: July 7, 2012'])(
    'offers only Approve when there is no new date to apply: %s',
    (content) => {
      renderReview({ page: 'event', pageId: 'evt_2', field: 'facts', content }, 'event');
      expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Apply and approve' })).toBeNull();
    }
  );

  it('shows the tournament facts next to a tournament correction and approves only the status', async () => {
    renderReview(
      { page: 'tournament', pageId: 'trn_1', field: 'facts', content: 'Champion: Batas' },
      'tournament'
    );
    expect(screen.getByText('Tournament correction')).toBeInTheDocument();
    expect(screen.getByText('Isabuhay 2026', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText(/Bracket size: 16 entrants/)).toBeInTheDocument();
    expect(screen.getByText('Champion: Batas')).toBeInTheDocument();
    vi.mocked(modals.openConfirmModal).mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const options = vi.mocked(modals.openConfirmModal).mock.calls[0][0];
    updateStatus.mockClear();
    await options.onConfirm?.();
    expect(updateStatus).toHaveBeenCalledWith({ id: 'fdb_1', status: 'approved' });
  });

  it('shows the league facts next to a league correction and approves only the status', async () => {
    renderReview(
      { page: 'league', pageId: 'leg_1', field: 'facts', content: 'Founders: M Zhayt' },
      'league'
    );
    expect(screen.getByText('League correction')).toBeInTheDocument();
    expect(screen.getByText(/Founders: Anygma/)).toBeInTheDocument();
    expect(screen.getByText('Founders: M Zhayt')).toBeInTheDocument();
    vi.mocked(modals.openConfirmModal).mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const options = vi.mocked(modals.openConfirmModal).mock.calls[0][0];
    updateStatus.mockClear();
    await options.onConfirm?.();
    expect(updateStatus).toHaveBeenCalledWith({ id: 'fdb_1', status: 'approved' });
  });

  it('shows the venue facts next to a venue correction and approves only the status', async () => {
    renderReview(
      { page: 'location', pageId: 'loc_1', field: 'facts', content: 'Address: 14 Rizal St' },
      'location'
    );
    expect(screen.getByText('Venue correction')).toBeInTheDocument();
    expect(screen.getByText('Tondo Covered Court', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText(/Address: 12 Rizal St, Tondo/)).toBeInTheDocument();
    expect(screen.getByText('Address: 14 Rizal St')).toBeInTheDocument();
    vi.mocked(modals.openConfirmModal).mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const options = vi.mocked(modals.openConfirmModal).mock.calls[0][0];
    updateStatus.mockClear();
    await options.onConfirm?.();
    expect(updateStatus).toHaveBeenCalledWith({ id: 'fdb_1', status: 'approved' });
  });

  it('shows the battle history next to its correction and approves only the status', async () => {
    renderReview(
      { page: 'emcee', pageId: 'emc_1', field: 'facts', content: 'A missing battle: vs Abra' },
      'battleHistory'
    );
    expect(screen.getByText('Battle history correction')).toBeInTheDocument();
    expect(screen.getByText('Batas', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText(/Batas vs Sinio · Lost/)).toBeInTheDocument();
    expect(screen.getByText('A missing battle: vs Abra')).toBeInTheDocument();
    vi.mocked(modals.openConfirmModal).mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const options = vi.mocked(modals.openConfirmModal).mock.calls[0][0];
    updateStatus.mockClear();
    await options.onConfirm?.();
    expect(updateStatus).toHaveBeenCalledWith({ id: 'fdb_1', status: 'approved' });
  });
});
