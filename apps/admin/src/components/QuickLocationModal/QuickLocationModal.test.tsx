import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@/test-utils';
import { QuickLocationModal } from './QuickLocationModal';

const { save } = vi.hoisted(() => ({ save: vi.fn() }));

vi.mock('@/api/locations', () => ({
  useSaveLocation: () => ({ mutateAsync: save, isPending: false }),
}));

const provinceField = () => screen.getByRole('textbox', { name: /^Province/ });

function setup() {
  const onCreated = vi.fn();
  const onClose = vi.fn();
  render(
    <QuickLocationModal opened initialName="Lugar Uno" onClose={onClose} onCreated={onCreated} />
  );
  return { onCreated, onClose };
}

describe('QuickLocationModal', () => {
  beforeEach(() => save.mockReset());

  it('creates an incomplete location from the typed name and hands it back', async () => {
    const saved = { id: 'loc-1', name: 'Lugar Uno' };
    save.mockResolvedValue(saved);
    const { onCreated } = setup();

    expect(await screen.findByLabelText(/^Name/)).toHaveValue('Lugar Uno');
    fireEvent.change(screen.getByLabelText(/^Address/), { target: { value: 'Tondo, Manila' } });
    await userEvent.type(provinceField(), 'manila{Enter}');
    fireEvent.click(screen.getByRole('button', { name: 'Add location' }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(saved));
    expect(save.mock.calls[0][0]).toEqual({
      input: {
        name: 'Lugar Uno',
        address: 'Tondo, Manila',
        province: 'Metro Manila',
        googleMapsUrl: '',
        googleEmbedUrl: '',
        phone: 'N/A',
        email: 'N/A',
        isComplete: false,
      },
      image: { imageSource: '', uploaded: null },
    });
  });

  it('does not save text that is not a province', async () => {
    setup();
    fireEvent.change(await screen.findByLabelText(/^Address/), { target: { value: 'Tondo' } });
    await userEvent.type(provinceField(), 'Atlantis');
    await userEvent.keyboard('{Enter}');

    expect(await screen.findByText('Select a province from the list')).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
  });

  it('cancels without saving', async () => {
    const { onClose } = setup();
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });
});
