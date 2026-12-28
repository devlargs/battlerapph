import { updateBattleFlags } from './battles';

const mocks = vi.hoisted(() => ({ update: vi.fn(), status: 'EMPTY' }));

vi.mock('@/lib/supabase', () => {
  const query = {
    select: () => query,
    eq: () => query,
    update: (values: unknown) => {
      mocks.update(values);
      return query;
    },
    maybeSingle: async () => ({ data: { status: mocks.status }, error: null }),
    then: (resolve: (value: unknown) => void) => resolve({ data: [{ id: 'btl_1' }], error: null }),
  };
  return { supabase: { from: () => query } };
});

describe('updateBattleFlags', () => {
  beforeEach(() => mocks.update.mockClear());

  it.each([
    ['PUBLISHED', 'Verse', 'PUBLISHED'],
    ['IN_PROGRESS', 'Verse', 'IN_PROGRESS'],
    ['EMPTY', 'Verse', 'IN_PROGRESS'],
    ['PUBLISHED', '', 'EMPTY'],
  ])('saving a verse on a %s battle ("%s") leaves it %s', async (from, verse, to) => {
    mocks.status = from;
    await updateBattleFlags('btl_1', { verse });
    expect(mocks.update).toHaveBeenCalledWith({ verse, status: to });
  });

  it('unpublishing still sets the status that was asked for', async () => {
    mocks.status = 'PUBLISHED';
    await updateBattleFlags('btl_1', { status: 'IN_PROGRESS' });
    expect(mocks.update).toHaveBeenCalledWith({ status: 'IN_PROGRESS' });
  });
});
