import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { applySavedRecord, listFields } from './listCache';

interface Item {
  id: string;
  alias: string;
  instagram: string | null;
  isComplete: boolean;
  wins?: number;
}

interface Params {
  page?: number;
  search?: string;
  sortBy?: 'alias';
  isComplete?: boolean;
}

const dependsOn = (params: Params) =>
  listFields<Item>(params, ['alias'], { isComplete: 'isComplete' });

const page = (items: Item[]) => ({
  items,
  pageInfo: { page: 1, limit: 10, total: items.length, totalPages: 1 },
});

const setup = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const original: Item = { id: 'emc_1', alias: 'Abra', instagram: null, isComplete: true, wins: 4 };
  return { client, original };
};

describe('listFields', () => {
  it('only lists fields for the params that are set', () => {
    expect(dependsOn({ page: 2 })).toEqual([]);
    expect(dependsOn({ search: 'ab' })).toEqual(['alias']);
    expect(dependsOn({ search: '  ' })).toEqual([]);
    expect(dependsOn({ sortBy: 'alias', isComplete: false })).toEqual(['alias', 'isComplete']);
  });
});

describe('applySavedRecord', () => {
  it('patches the row in place when the list does not depend on the changed field', async () => {
    const { client, original } = setup();
    const key = ['emcees', 'list', { page: 1 }];
    const fetcher = vi.fn();
    client.setQueryData(key, page([original]));
    client.getQueryCache().find({ queryKey: key })!.options.queryFn = fetcher;

    await applySavedRecord(
      ['emcees'],
      { ...original, wins: undefined, instagram: 'ig' },
      dependsOn,
      client
    );

    const data = client.getQueryData<ReturnType<typeof page>>(key)!;
    expect(data.items[0]).toMatchObject({ instagram: 'ig', alias: 'Abra' });
    expect(client.getQueryState(key)!.isInvalidated).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('keeps list-only fields the saved record does not carry', async () => {
    const { client, original } = setup();
    const key = ['emcees', 'list', { page: 1 }];
    client.setQueryData(key, page([original]));
    const { wins: _wins, ...saved } = original;

    await applySavedRecord(['emcees'], { ...saved, instagram: 'ig' }, dependsOn, client);

    expect(client.getQueryData<ReturnType<typeof page>>(key)!.items[0].wins).toBe(4);
  });

  it('refetches the list when a searched, sorted or filtered field changed', async () => {
    const { client, original } = setup();
    const searched = ['emcees', 'list', { search: 'ab' }];
    const filtered = ['emcees', 'list', { isComplete: true }];
    client.setQueryData(searched, page([original]));
    client.setQueryData(filtered, page([original]));

    await applySavedRecord(['emcees'], { ...original, alias: 'Zabra' }, dependsOn, client);

    expect(client.getQueryState(searched)!.isInvalidated).toBe(true);
    expect(client.getQueryData<ReturnType<typeof page>>(filtered)!.items[0].alias).toBe('Zabra');
    expect(client.getQueryState(filtered)!.isInvalidated).toBe(false);
  });

  it('marks lists without the record and non-list queries stale', async () => {
    const { client, original } = setup();
    const otherPage = ['emcees', 'list', { page: 2 }];
    const detail = ['emcees', 'detail', original.id];
    client.setQueryData(otherPage, page([{ ...original, id: 'emc_2' }]));
    client.setQueryData(detail, original);
    client.setQueryData(['battles', 'list', {}], page([]));

    await applySavedRecord(['emcees'], { ...original, instagram: 'ig' }, dependsOn, client);

    expect(client.getQueryState(otherPage)!.isInvalidated).toBe(true);
    expect(client.getQueryState(detail)!.isInvalidated).toBe(true);
    expect(client.getQueryState(['battles', 'list', {}])!.isInvalidated).toBe(false);
  });
});
