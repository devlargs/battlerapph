import type { FeedbackField } from '@/types/database';
import { fetchVenueCorrection } from './venueCorrections';

const mocks = vi.hoisted(() => ({
  venues: [] as { id: string; name: string }[],
  eq: vi.fn(),
  fetchEvent: vi.fn(),
}));

vi.mock('@/lib/supabase', () => {
  const query = {
    select: () => query,
    eq: (...args: unknown[]) => {
      mocks.eq(...args);
      return query;
    },
    limit: async () => ({ data: mocks.venues, error: null }),
    maybeSingle: async () => ({ data: { event_id: 'evt_9' }, error: null }),
  };
  return { supabase: { from: () => query } };
});
vi.mock('./events', () => ({ fetchEvent: mocks.fetchEvent }));

const correction = (overrides = {}) => ({
  page: 'event' as const,
  pageId: 'evt_1',
  field: 'facts' as FeedbackField,
  content: 'Venue: Tiu Theater',
  ...overrides,
});
const baraks = { id: 'loc_1', name: 'Baraks' };
const tiu = { id: 'loc_2', name: 'Tiu Theater' };

describe('fetchVenueCorrection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.venues = [tiu];
    mocks.fetchEvent.mockImplementation(async (id: string) => ({
      id,
      name: 'Ahon 11',
      location: baraks,
    }));
  });

  it('finds the venue and the event it changes', async () => {
    expect(await fetchVenueCorrection(correction())).toEqual({
      event: { id: 'evt_1', name: 'Ahon 11' },
      from: 'Baraks',
      to: tiu,
    });
    expect(mocks.eq).toHaveBeenCalledWith('name', 'Tiu Theater');
  });

  it("changes the battle's event for a battle correction", async () => {
    const result = await fetchVenueCorrection(correction({ page: 'battle', pageId: 'btl_1' }));
    expect(result?.event.id).toBe('evt_9');
  });

  it('cannot apply an unknown or shared name, the same venue or a missing event', async () => {
    mocks.venues = [];
    expect(await fetchVenueCorrection(correction())).toBeNull();
    mocks.venues = [tiu, { ...tiu, id: 'loc_3' }];
    expect(await fetchVenueCorrection(correction())).toBeNull();
    mocks.venues = [baraks];
    expect(await fetchVenueCorrection(correction({ content: 'Venue: Baraks' }))).toBeNull();
    mocks.venues = [tiu];
    mocks.fetchEvent.mockResolvedValue(null);
    expect(await fetchVenueCorrection(correction())).toBeNull();
  });

  it.each([
    { content: 'League: Tiu Theater' },
    { content: 'Venue: Tiu Theater\nSee the poster' },
    { page: 'location' as const },
    { page: 'battle' as const, field: 'matchup' as FeedbackField },
  ])('looks nothing up for other feedback: %o', async (overrides) => {
    expect(await fetchVenueCorrection(correction(overrides))).toBeNull();
    expect(mocks.eq).not.toHaveBeenCalled();
  });
});
