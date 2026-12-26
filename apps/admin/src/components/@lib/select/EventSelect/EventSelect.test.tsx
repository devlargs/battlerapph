import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EventListParams } from '@/api/events';
import { render, screen } from '@/test-utils';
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
          { id: 'evt_2', name: 'Zoning 20' },
          { id: 'evt_1', name: 'Ahon 1' },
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
});
