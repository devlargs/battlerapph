import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchEmcee, saveEmcee, type Emcee } from './emcees';
import { generateEmceeDetails, SearchUnavailableError } from './generateEmcee';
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
const answer = (...lines: object[]) =>
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(lines.map((line) => `${JSON.stringify(line)}\n`).join(''), {
        headers: { 'Content-Type': 'application/x-ndjson' },
      })
    )
  );

describe('generateEmceeDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchEmcee).mockResolvedValue(emcee);
  });

  it('saves only what is certain and brings it into the list', async () => {
    const onProgress = vi.fn();
    answer(
      { step: 'searching', target: 'Lucas fliptop' },
      { step: 'done', details: { firstName: found('Juan'), lastName: found('Cruz', 80) } }
    );

    await expect(generateEmceeDetails('emcee_1', { onProgress })).resolves.toEqual(['firstName']);
    expect(onProgress.mock.calls).toEqual([
      [{ step: 'searching', target: 'Lucas fliptop' }],
      [{ step: 'saving' }],
    ]);
    expect(JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string)).toEqual({
      alias: 'Lucas',
      otherAliases: [],
      battles: ['Lucas vs Siege'],
    });
    expect(saveEmcee).toHaveBeenCalledWith({ id: 'emcee_1', input: { firstName: 'Juan' } });
    expect(applySavedRecord).toHaveBeenCalled();
  });

  it('keeps a value entered during the search', async () => {
    answer({ step: 'done', details: { firstName: found('Juan') } });
    vi.mocked(fetchEmcee)
      .mockResolvedValueOnce(emcee)
      .mockResolvedValueOnce({ ...emcee, firstName: 'Pedro' });

    await expect(generateEmceeDetails('emcee_1')).resolves.toEqual([]);
    expect(saveEmcee).not.toHaveBeenCalled();
  });

  it('passes the reason of a failed search on and saves nothing', async () => {
    answer({ step: 'error', message: 'Claude: Not logged in' });
    const failed = generateEmceeDetails('emcee_1');
    await expect(failed).rejects.toThrow('Not logged in');
    await expect(failed).rejects.not.toBeInstanceOf(SearchUnavailableError);
    expect(saveEmcee).not.toHaveBeenCalled();
  });

  it.each([
    ['gone', () => vi.fn().mockRejectedValue(new TypeError('Failed to fetch')), /npm run admin/],
    ['busy', () => vi.fn().mockResolvedValue(new Response('{}', { status: 409 })), /still busy/],
    ['cut off', () => vi.fn().mockResolvedValue(new Response('<html>')), /npm run admin/],
  ])('can be tried again when the service is %s', async (_name, fetchMock, message) => {
    vi.stubGlobal('fetch', fetchMock());
    const failed = generateEmceeDetails('emcee_1');
    await expect(failed).rejects.toBeInstanceOf(SearchUnavailableError);
    await expect(failed).rejects.toThrow(message);
  });

  it('saves nothing when it is stopped at the end of the search', async () => {
    const abort = new AbortController();
    answer({ step: 'done', details: { firstName: found('Juan') } });
    vi.mocked(fetchEmcee)
      .mockResolvedValueOnce(emcee)
      .mockImplementationOnce(async () => {
        abort.abort();
        return emcee;
      });
    await expect(generateEmceeDetails('emcee_1', { signal: abort.signal })).rejects.toThrow();
    expect(saveEmcee).not.toHaveBeenCalled();
  });
});
