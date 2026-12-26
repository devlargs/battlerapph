import { fetchEvents } from './events';

const mocks = vi.hoisted(() => ({ is: vi.fn() }));

vi.mock('@/lib/supabase', () => {
  const query = {
    select: () => query,
    eq: () => query,
    is: (...filter: unknown[]) => {
      mocks.is(...filter);
      return query;
    },
    order: () => query,
    range: async () => ({ data: [], count: 0, error: null }),
  };
  return { supabase: { from: () => query } };
});

describe('event list filters', () => {
  beforeEach(() => mocks.is.mockClear());

  it('lists every event while the toggle is off', async () => {
    await fetchEvents({});
    expect(mocks.is).not.toHaveBeenCalled();
  });

  it('keeps only events whose main event is empty', async () => {
    await fetchEvents({ noMainEvent: true });
    expect(mocks.is.mock.calls).toEqual([['main_event', null]]);
  });
});
