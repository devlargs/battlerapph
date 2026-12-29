import { emceeListFields, fetchEmcees } from './emcees';

const mocks = vi.hoisted(() => ({ or: vi.fn(), order: vi.fn(), rows: [] as object[] }));

vi.mock('@/lib/supabase', () => {
  const query = {
    select: () => query,
    or: (filter: string) => {
      mocks.or(filter);
      return query;
    },
    order: (column: string, options: object) => {
      mocks.order(column, options);
      return query;
    },
    range: async () => ({ data: mocks.rows, count: mocks.rows.length, error: null }),
  };
  return { supabase: { from: () => query, rpc: async () => ({ data: [], error: null }) } };
});

const filtersFor = async (params: Parameters<typeof fetchEmcees>[0]) => {
  mocks.or.mockClear();
  await fetchEmcees(params);
  return mocks.or.mock.calls.map(([filter]) => filter);
};

describe('emcee list filters', () => {
  it('sends no filter while the toggles are off', async () => {
    expect(await filtersFor({})).toEqual([]);
  });

  it('matches emcees missing either name', async () => {
    expect(await filtersFor({ noName: true })).toEqual([
      'first_name.is.null,first_name.eq.,last_name.is.null,last_name.eq.',
    ]);
  });

  it('needs every social link to be empty', async () => {
    expect(await filtersFor({ noSocials: true })).toEqual([
      'facebook.is.null,facebook.eq.',
      'instagram.is.null,instagram.eq.',
      'twitter.is.null,twitter.eq.',
      'youtube.is.null,youtube.eq.',
      'spotify.is.null,spotify.eq.',
    ]);
  });

  it('refetches a filtered list when a field it tests is edited', () => {
    expect(emceeListFields({ noName: true })).toEqual(['firstName', 'lastName']);
    expect(emceeListFields({ noSocials: true })).toEqual([
      'facebook',
      'instagram',
      'twitter',
      'youtube',
      'spotify',
    ]);
  });
});

describe('emcee total views', () => {
  it('orders by the computed total, then alias, and returns it as a number', async () => {
    mocks.rows = [
      { id: 'emc_1', alias: 'Abra', total_views: 190 },
      { id: 'emc_2', alias: 'Zaito', total_views: null },
    ];
    const { items } = await fetchEmcees({ sortBy: 'totalViews', sortOrder: 'desc' });
    mocks.rows = [];
    expect(mocks.order.mock.calls.slice(-2)).toEqual([
      ['emcee_total_views', { ascending: false, nullsFirst: false }],
      ['alias', { ascending: true }],
    ]);
    expect(items.map((item) => item.totalViews)).toEqual([190, 0]);
  });
});

describe('emcee accolades sort', () => {
  it('orders by the number of accolades, then alias, and refetches when they are edited', async () => {
    await fetchEmcees({ sortBy: 'accolades', sortOrder: 'desc' });
    expect(mocks.order.mock.calls.slice(-2)).toEqual([
      ['emcee_accolade_count', { ascending: false, nullsFirst: false }],
      ['alias', { ascending: true }],
    ]);
    expect(emceeListFields({ sortBy: 'accolades' })).toEqual(['accolades']);
  });
});
