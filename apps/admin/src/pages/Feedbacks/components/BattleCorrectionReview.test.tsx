import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';

import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import type { Feedback } from '@/api/feedbacks';
import { BattleCorrectionReview, type BattleCorrectionKind } from './BattleCorrectionReview';

const updateStatus = vi.fn();

vi.mock('@mantine/modals', () => ({
  modals: { openConfirmModal: vi.fn() },
}));

vi.mock('@/api/battles', () => ({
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

const renderReview = (overrides: Partial<Feedback> = {}, kind: BattleCorrectionKind = 'matchup') =>
  render(
    <MantineProvider>
      <BattleCorrectionReview
        kind={kind}
        feedback={{ ...feedback, ...overrides }}
        onDone={() => {}}
      />
    </MantineProvider>
  );

describe('BattleCorrectionReview', () => {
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
    expect(screen.getByText('Date: It was Jul 07, 2012')).toBeInTheDocument();
  });
});
