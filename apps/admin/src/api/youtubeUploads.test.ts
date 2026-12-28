import { fetchYoutubeUploads, setUploadDismissed } from './youtubeUploads';

const mocks = vi.hoisted(() => ({ call: vi.fn(), rows: [] as unknown[] }));

vi.mock('@/lib/supabase', () => {
  const query: Record<string, unknown> = {
    then: (resolve: (value: unknown) => void) => resolve({ data: mocks.rows, error: null }),
  };
  for (const name of ['from', 'select', 'eq', 'order', 'update']) {
    query[name] = (...args: unknown[]) => {
      mocks.call(name, ...args);
      return query;
    };
  }
  return { supabase: query };
});

describe('youtube uploads', () => {
  beforeEach(() => mocks.call.mockClear());

  it('reads the pending ones newest first', async () => {
    mocks.rows = [{ id: 'ytu_1', youtube_id: 'abc', channel_name: 'FlipTop', dismissed: false }];
    const [upload] = await fetchYoutubeUploads(false);
    expect(upload).toMatchObject({ id: 'ytu_1', youtubeId: 'abc', channelName: 'FlipTop' });
    expect(mocks.call).toHaveBeenCalledWith('eq', 'dismissed', false);
    expect(mocks.call).toHaveBeenCalledWith('order', 'published_at', { ascending: false });
  });

  it('restores by clearing the dismissal, and fails when no row was reached', async () => {
    mocks.rows = [{ id: 'ytu_1' }];
    await setUploadDismissed({ id: 'ytu_1', dismissed: false });
    expect(mocks.call).toHaveBeenCalledWith('update', { dismissed_at: null });
    mocks.rows = [];
    await expect(setUploadDismissed({ id: 'ytu_1', dismissed: true })).rejects.toThrow(/dismiss/);
  });
});
