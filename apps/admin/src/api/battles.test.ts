import { fetchBattles } from './battles';

const mocks = vi.hoisted(() => ({ filter: vi.fn() }));

vi.mock('@/lib/supabase', () => {
  const record =
    (name: string) =>
    (...args: unknown[]) => {
      mocks.filter(name, ...args);
      return query;
    };
  const query = {
    select: () => query,
    eq: record('eq'),
    is: record('is'),
    order: () => query,
    range: async () => ({ data: [], count: 0, error: null }),
  };
  return { supabase: { from: () => query } };
});

describe('battle list filters', () => {
  beforeEach(() => mocks.filter.mockClear());

  it('lists every battle while the toggles are off', async () => {
    await fetchBattles({});
    expect(mocks.filter).not.toHaveBeenCalled();
  });

  it('keeps only battles with no YouTube video, promo battles included', async () => {
    await fetchBattles({ noVideo: true });
    expect(mocks.filter.mock.calls).toEqual([
      ['eq', 'youtube_video_urls', '{}'],
      ['is', 'youtube_id', null],
    ]);
  });
});
