import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EventListParams } from '@/api/events';
import { fireEvent, render, screen } from '@/test-utils';
import { EventSelect } from './EventSelect';

const useEventsQuery = vi.fn();

vi.mock('@/api/events', () => ({
  useEventsQuery: (params: EventListParams) => useEventsQuery(params),
}));

const props = {
  name: 'event',
  value: '',
  onChange: vi.fn(),
  onBlur: vi.fn(),
  required: true,
  error: undefined,
};

describe('EventSelect', () => {
  beforeEach(() => {
    useEventsQuery.mockReset().mockReturnValue({
      data: {
        items: [
          {
            id: 'evt_2',
            name: 'Zoning 20',
            image: 'https://example.com/zoning.webp',
            cardImage: 'https://example.com/zoning-card.webp',
          },
          { id: 'evt_1', name: 'Ahon 1', image: null, cardImage: null },
        ],
      },
    });
  });

  it('lists the latest events first when asked to', async () => {
    render(<EventSelect {...props} newestFirst />);

    expect(useEventsQuery).toHaveBeenCalledWith(
      expect.objectContaining({ sortBy: 'date', sortOrder: 'desc' })
    );
    await userEvent.click(screen.getByRole('textbox', { name: /event/i }));
    const options = await screen.findAllByRole('option', { hidden: true });
    expect(options.map((option) => option.textContent)).toEqual(['Zoning 20', 'Ahon 1']);
  });

  it('lists events A to Z by default', () => {
    render(<EventSelect {...props} />);

    expect(useEventsQuery).toHaveBeenCalledWith(
      expect.objectContaining({ sortBy: 'name', sortOrder: 'asc' })
    );
  });

  it('previews the picture of the picked event', async () => {
    render(<EventSelect {...props} value="evt_2" />);

    await userEvent.hover(screen.getByRole('img', { name: 'Picture of Zoning 20' }));
    const preview = await screen.findByTestId('image-preview');
    expect(preview.querySelector('img[src="https://example.com/zoning.webp"]')).toBeInTheDocument();
  });

  it('leaves the picture out of the field when told to', () => {
    render(<EventSelect {...props} value="evt_2" pictureInField={false} />);

    expect(screen.getByRole('textbox', { name: /event/i })).toHaveValue('Zoning 20');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows no picture for an event without one', () => {
    render(<EventSelect {...props} value="evt_1" />);

    expect(screen.getByRole('textbox', { name: /event/i })).toHaveValue('Ahon 1');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('previews an event in the list without picking it', async () => {
    const onChange = vi.fn();
    render(<EventSelect {...props} onChange={onChange} newestFirst />);

    await userEvent.click(screen.getByRole('textbox', { name: /event/i }));
    const [zoning, ahon] = await screen.findAllByRole('option', { hidden: true });
    expect(ahon.querySelector('img')).not.toBeInTheDocument();
    fireEvent.mouseEnter(zoning.querySelector('img')!.parentElement!);
    expect(await screen.findByTestId('image-preview')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
