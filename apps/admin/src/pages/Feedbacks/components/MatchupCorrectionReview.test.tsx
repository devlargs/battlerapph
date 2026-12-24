import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';

import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import type { Feedback } from '@/api/feedbacks';
import { MatchupCorrectionReview } from './MatchupCorrectionReview';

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

const renderReview = (overrides: Partial<Feedback> = {}) =>
  render(
    <MantineProvider>
      <MatchupCorrectionReview feedback={{ ...feedback, ...overrides }} onDone={() => {}} />
    </MantineProvider>
  );

describe('MatchupCorrectionReview', () => {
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
});
