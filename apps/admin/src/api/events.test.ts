import { fetchEvents } from './events';

const mocks = vi.hoisted(() => ({
  is: vi.fn(),
  in: vi.fn(),
  rows: [] as unknown[],
}));

vi.mock('@/lib/supabase', () => {
  const query = {
    select: () => query,
    eq: () => query,
    is: (...filter: unknown[]) => {
      mocks.is(...filter);
      return query;
    },
    in: (...filter: unknown[]) => {
      mocks.in(...filter);
      return query;
    },
    order: () => query,
    range: async () => ({ data: mocks.rows, count: mocks.rows.length, error: null }),
  };
  return { supabase: { from: () => query } };
});

describe('event list filters', () => {
  beforeEach(() => {
    mocks.is.mockClear();
    mocks.in.mockClear();
    mocks.rows = [];
  });

  it('lists every event while the toggle is off', async () => {
    await fetchEvents({});
    expect(mocks.is).not.toHaveBeenCalled();
    await fetchEvents({ videoStatuses: [] });
    expect(mocks.in).not.toHaveBeenCalled();
  });

  it('keeps only events whose main event is empty', async () => {
    await fetchEvents({ noMainEvent: true });
    expect(mocks.is.mock.calls).toEqual([['main_event', null]]);
  });

  it('keeps only events in the picked video states', async () => {
    await fetchEvents({ videoStatuses: ['NONE', 'SOME'] });
    expect(mocks.in.mock.calls).toEqual([['event_video_status', ['NONE', 'SOME']]]);
  });

  it('reads the battle and video counts', async () => {
    mocks.rows = [{ id: 'evt_1', name: 'Ahon', battle_count: 10, video_count: 3 }];
    const { items } = await fetchEvents({});
    expect(items[0]).toMatchObject({ battleCount: 10, videoCount: 3 });
  });
});
