import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchEmcee, saveEmcee, type Emcee } from './emcees';
import { generateEmceeDetails } from './generateEmcee';
import { applySavedRecord } from './listCache';

vi.mock('./emcees', () => ({
  emceeKeys: { all: ['emcees'] },
  emceeListFields: vi.fn(),
  fetchEmcee: vi.fn(),
  saveEmcee: vi.fn(),
}));
vi.mock('./listCache', () => ({ applySavedRecord: vi.fn() }));
vi.mock('@/lib/supabase', () => {
  const query: Record<string, unknown> = {};
  for (const method of ['select', 'eq', 'order']) {
    query[method] = () => query;
  }
  query.limit = async () => ({ data: [{ name: 'Lucas vs Siege' }], error: null });
  return { supabase: { from: () => query } };
});

const emcee = {
  id: 'emcee_1',
  alias: 'Lucas',
  otherAliases: [],
  firstName: null,
} as unknown as Emcee;
const found = (value: string, confidence = 97) => ({ value, confidence, source: 'https://a.ph' });
const answer = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));

describe('generateEmceeDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchEmcee).mockResolvedValue(emcee);
  });

  it('saves only what is certain and brings it into the list', async () => {
    answer({ details: { firstName: found('Juan'), lastName: found('Cruz', 80) } });

    await expect(generateEmceeDetails('emcee_1')).resolves.toEqual(['firstName']);
    expect(JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string)).toEqual({
      alias: 'Lucas',
      otherAliases: [],
      battles: ['Lucas vs Siege'],
    });
    expect(saveEmcee).toHaveBeenCalledWith({ id: 'emcee_1', input: { firstName: 'Juan' } });
    expect(applySavedRecord).toHaveBeenCalled();
  });

  it('keeps a value entered during the search', async () => {
    answer({ details: { firstName: found('Juan') } });
    vi.mocked(fetchEmcee)
      .mockResolvedValueOnce(emcee)
      .mockResolvedValueOnce({ ...emcee, firstName: 'Pedro' });

    await expect(generateEmceeDetails('emcee_1')).resolves.toEqual([]);
    expect(saveEmcee).not.toHaveBeenCalled();
  });

  it('passes the reason of a failed search on and saves nothing', async () => {
    answer({ message: 'Claude: Not logged in' }, 502);
    await expect(generateEmceeDetails('emcee_1')).rejects.toThrow('Not logged in');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(generateEmceeDetails('emcee_1')).rejects.toThrow('npm run admin');
    expect(saveEmcee).not.toHaveBeenCalled();
  });
});
