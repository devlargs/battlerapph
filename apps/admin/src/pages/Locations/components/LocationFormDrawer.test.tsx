import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@/test-utils';
import { useLocation } from '../store/useLocation';
import { LocationFormDrawer } from './LocationFormDrawer';

const { save } = vi.hoisted(() => ({ save: vi.fn() }));

vi.mock('@/api/locations', () => ({
  useSaveLocation: () => ({ mutateAsync: save, isPending: false }),
}));

vi.mock('@/components/@lib/select/ProvinceSelect/ProvinceSelect', () => ({
  ProvinceSelect: () => null,
}));

vi.mock('@/components/ImageSource', () => ({ default: () => null }));

const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('LocationFormDrawer', () => {
  beforeEach(() => {
    save.mockReset();
    useLocation.getState().resetLocationStore();
    useLocation.setState({ openDrawer: true, drawerType: 'create' });
  });

  it.each(['', 'N/A'])('creates a location whose map is "%s"', async (map) => {
    render(<LocationFormDrawer />);
    const submit = await screen.findByRole('button', { name: 'Create Location' });
    type(/^Name/, 'Tondo Covered Court');
    type(/^Address/, 'Tondo, Manila');
    if (map) {
      type(/^Map embed address/, map);
      type(/^Google Maps link/, map);
    }
    expect(screen.getByLabelText(/^Map embed address/)).not.toBeRequired();
    expect(screen.getByLabelText(/^Google Maps link/)).not.toBeRequired();
    fireEvent.click(submit);

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.calls[0][0].input).toMatchObject({
      name: 'Tondo Covered Court',
      address: 'Tondo, Manila',
      googleEmbedUrl: '',
      googleMapsUrl: '',
      phone: 'N/A',
      email: 'N/A',
    });
  });
});
