import { emceeListFields, fetchEmcees } from './emcees';

const mocks = vi.hoisted(() => ({ or: vi.fn() }));

vi.mock('@/lib/supabase', () => {
  const query = {
    select: () => query,
    or: (filter: string) => {
      mocks.or(filter);
      return query;
    },
    order: () => query,
    range: async () => ({ data: [], count: 0, error: null }),
  };
  return { supabase: { from: () => query } };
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
