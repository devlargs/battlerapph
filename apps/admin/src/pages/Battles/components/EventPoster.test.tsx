import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { EventPoster } from './EventPoster';

const useEventQuery = vi.fn();
vi.mock('@/api/events', () => ({ useEventQuery: (id: string) => useEventQuery(id) }));

const event = {
  name: 'Ahon 1',
  image: 'https://example.com/poster.webp',
  cardImage: 'https://example.com/card.webp',
};

describe('EventPoster', () => {
  beforeEach(() => {
    useEventQuery.mockReset().mockReturnValue({ data: event });
  });

  it('shows the full picture without hovering', () => {
    render(<EventPoster eventId="evt_1" />);
    expect(useEventQuery).toHaveBeenCalledWith('evt_1');
    expect(screen.getByRole('img', { name: 'Poster of Ahon 1' })).toHaveAttribute(
      'src',
      event.image
    );
  });

  it('draws nothing for an event without a picture', () => {
    useEventQuery.mockReturnValue({ data: { ...event, image: null, cardImage: null } });
    render(<EventPoster eventId="evt_1" />);
    expect(screen.queryByRole('figure')).not.toBeInTheDocument();
  });

  it('draws nothing when the picture fails, then shows the next event', () => {
    const { rerender } = render(<EventPoster eventId="evt_1" />);
    fireEvent.error(screen.getByRole('img', { name: 'Poster of Ahon 1' }));
    expect(screen.queryByRole('figure')).not.toBeInTheDocument();

    useEventQuery.mockReturnValue({
      data: { ...event, name: 'Ahon 2', image: 'https://example.com/2.webp' },
    });
    rerender(<EventPoster eventId="evt_2" />);
    expect(screen.getByRole('img', { name: 'Poster of Ahon 2' })).toBeInTheDocument();
  });
});
