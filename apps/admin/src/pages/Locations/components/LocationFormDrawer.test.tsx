import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@/test-utils';
import { useLocation } from '../store/useLocation';
import { LocationFormDrawer } from './LocationFormDrawer';

const { save } = vi.hoisted(() => ({ save: vi.fn() }));

vi.mock('@/api/locations', () => ({
  useSaveLocation: () => ({ mutateAsync: save, isPending: false }),
}));

vi.mock('@/components/ImageSource', () => ({ default: () => null }));

const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const provinceField = () => screen.getByRole('textbox', { name: /^Province/ });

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
    await userEvent.type(provinceField(), 'manila{Enter}');
    expect(provinceField()).toHaveValue('Metro Manila');
    fireEvent.click(submit);

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.calls[0][0].input).toMatchObject({
      name: 'Tondo Covered Court',
      address: 'Tondo, Manila',
      province: 'Metro Manila',
      googleEmbedUrl: '',
      googleMapsUrl: '',
      phone: 'N/A',
      email: 'N/A',
    });
  });

  it('narrows the provinces while typing', async () => {
    render(<LocationFormDrawer />);
    await screen.findByRole('button', { name: 'Create Location' });

    await userEvent.type(provinceField(), 'ILOCOS');
    const options = screen.getAllByRole('option', { hidden: true });
    expect(options.map((option) => option.textContent)).toEqual(['Ilocos Norte', 'Ilocos Sur']);
  });

  it('does not save text that is not a province', async () => {
    render(<LocationFormDrawer />);
    await screen.findByRole('button', { name: 'Create Location' });
    type(/^Name/, 'Tondo Covered Court');
    type(/^Address/, 'Tondo, Manila');

    await userEvent.type(provinceField(), 'Atlantis');
    expect(screen.getByText('No province found')).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');

    expect(await screen.findByText('Select a province from the list')).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
  });
});
