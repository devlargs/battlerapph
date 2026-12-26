import { createBattles, fetchBattles } from './battles';

const mocks = vi.hoisted(() => ({ filter: vi.fn(), rpc: vi.fn() }));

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
    not: record('not'),
    order: () => query,
    range: async () => ({ data: [], count: 0, error: null }),
  };
  return {
    supabase: {
      from: () => query,
      rpc: (...args: unknown[]) => ({ single: () => mocks.rpc(...args) }),
    },
  };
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

  it('keeps only battles with a YouTube video', async () => {
    await fetchBattles({ hasVideo: true });
    expect(mocks.filter.mock.calls).toEqual([['not', 'youtube_id', 'is', null]]);
  });
});

describe('createBattles', () => {
  it('goes on after a refused battle and reports each result', async () => {
    const refused = new Error('battle_name_taken: A vs B already exists');
    mocks.rpc
      .mockResolvedValueOnce({ data: null, error: refused })
      .mockResolvedValueOnce({ data: { id: 'btl_2' }, error: null });
    const onResult = vi.fn();
    const battle = (name: string) => ({
      input: { name, youtubeVideoUrls: [], noVideoYet: true },
      emceeIds: ['a', 'b'],
      winnerIds: ['a'],
    });
    await createBattles({ battles: [battle('A vs B'), battle('C vs D')], onResult });
    expect(onResult.mock.calls).toEqual([[0, refused], [1]]);
    expect(mocks.rpc.mock.calls[1][1]).toMatchObject({
      p_id: null,
      p_battle: { name: 'C vs D', no_video_yet: true },
    });
  });
});
