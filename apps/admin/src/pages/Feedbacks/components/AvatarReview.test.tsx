import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';

import '@testing-library/jest-dom';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { Feedback } from '@/api/feedbacks';
import { AvatarReview } from './AvatarReview';

const mocks = vi.hoisted(() => ({ applyPicture: vi.fn(), updateStatus: vi.fn() }));

vi.mock('@mantine/modals', () => ({ modals: { openConfirmModal: vi.fn() } }));
vi.mock('@/lib/supabase', () => ({ supabase: {} }));

const emcee = { id: 'emc_1', alias: 'Loonie', image: 'https://cdn/old.webp', imageSource: null };

vi.mock('@/api/emcees', () => ({
  useEmceeQuery: () => ({ isLoading: false, data: emcee }),
}));
vi.mock('@/api/feedbacks', () => ({
  useUpdateFeedbackStatus: () => ({ mutateAsync: mocks.updateStatus, isPending: false }),
}));
vi.mock('@/api/suggestedPictures', () => ({
  isPictureLink: (content: string) => content.startsWith('https://'),
  useSuggestedPictureQuery: (content: string) => ({
    isLoading: false,
    data: content.startsWith('https://') ? content : 'https://signed/new.webp',
  }),
  useApplySuggestedPicture: () => ({ mutateAsync: mocks.applyPicture, isPending: false }),
}));

const feedback = (overrides: Partial<Feedback> = {}): Feedback => ({
  id: 'fdb_1',
  items: [],
  page: 'emcee',
  pageId: 'emc_1',
  slug: 'loonie',
  content: 'emcee/new.webp',
  field: 'image',
  status: 'pending',
  ipAddress: '',
  createdBy: null,
  createdAt: '2026-12-25T00:00:00Z',
  updatedAt: '2026-12-25T00:00:00Z',
  ...overrides,
});

const onDone = vi.fn();
const show = (overrides?: Partial<Feedback>) =>
  render(
    <MantineProvider>
      <AvatarReview feedback={feedback(overrides)} onDone={onDone} />
    </MantineProvider>
  );

const approve = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Approve and Apply Changes' }));
  const options = vi.mocked(modals.openConfirmModal).mock.lastCall?.[0];
  await act(async () => options?.onConfirm?.());
};

describe('AvatarReview', () => {
  beforeEach(() => vi.resetAllMocks());

  it('shows both pictures and applies the suggestion before approving it', async () => {
    show();
    expect(screen.getByAltText('Current avatar')).toHaveAttribute('src', 'https://cdn/old.webp');
    expect(screen.getByAltText('Suggested avatar')).toHaveAttribute(
      'src',
      'https://signed/new.webp'
    );
    await approve();
    expect(mocks.applyPicture).toHaveBeenCalledWith({
      emcee,
      content: 'emcee/new.webp',
      savedCopy: undefined,
    });
    expect(mocks.updateStatus).toHaveBeenCalledWith({ id: 'fdb_1', status: 'approved' });
    expect(onDone).toHaveBeenCalled();
  });

  it('offers a saved copy when a linked picture cannot be downloaded', async () => {
    mocks.applyPicture.mockRejectedValueOnce(new Error('Could not download that image'));
    const { container } = show({ content: 'https://blocked.example/a.jpg' });
    await approve();
    expect(screen.getByText('Could not download that image')).toBeInTheDocument();
    expect(mocks.updateStatus).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();

    const file = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(mocks.applyPicture).toHaveBeenLastCalledWith({
      emcee,
      content: 'https://blocked.example/a.jpg',
      savedCopy: file,
    });
  });

  it('offers no approval once reviewed or withdrawn', () => {
    show({ status: 'withdrawn' });
    expect(screen.queryByRole('button', { name: 'Approve and Apply Changes' })).toBeNull();
  });
});
