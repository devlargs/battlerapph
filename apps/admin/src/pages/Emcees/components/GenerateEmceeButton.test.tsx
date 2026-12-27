import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { fetchEmcee, useEmceesQuery, type Emcee } from '@/api/emcees';
import {
  generateEmceeDetails,
  SearchUnavailableError,
  type GenerateEmceeOptions,
} from '@/api/generateEmcee';
import { FloatingQueueDock } from '@/components/FloatingQueue/FloatingQueue';
import { openPanel, useFloatingQueue } from '@/components/FloatingQueue/useFloatingQueue';
import type { GeneratedField } from '@/lib/generatedEmcee';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { act, fireEvent, render, screen, waitFor, within } from '@/test-utils';
import { useDetailsQueue } from '../store/useDetailsQueue';
import { useEmcee } from '../store/useEmcee';
import { DetailsQueue } from './DetailsQueue';
import { EmceesTable } from './EmceesTable';

vi.mock('@/api/emcees', () => ({
  fetchEmcee: vi.fn(),
  useEmceesQuery: vi.fn(),
  useDeleteEmcee: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock('@/api/generateEmcee', () => ({
  generateEmceeDetails: vi.fn(),
  SearchUnavailableError: class extends Error {},
}));
vi.mock('@/pages/Auth/store/useLogin', () => ({ useCurrentUserRole: vi.fn() }));

const STORAGE_KEY = 'admin:emcee-details-queue';

const showEmcees = (extra: object = {}) => {
  vi.mocked(useEmceesQuery).mockReturnValue({
    data: {
      items: ['Lucas', 'Siege', 'Zaki'].map((alias) => ({
        id: alias,
        alias,
        accolades: [],
        otherAliases: [],
        ...extra,
      })),
      pageInfo: { totalPages: 1, totalCount: 3 },
    },
  } as unknown as ReturnType<typeof useEmceesQuery>);
  // `env="test"` opens the panel without a transition.
  return render(
    <MantineProvider env="test">
      <EmceesTable />
      <FloatingQueueDock>
        <DetailsQueue />
      </FloatingQueueDock>
    </MantineProvider>
  );
};

const click = (element: HTMLElement) => act(async () => void fireEvent.click(element));
const rowButton = (alias: string, name: string) =>
  within(screen.getByRole('cell', { name: alias }).closest('tr')!).queryByRole('button', { name });
const press = (alias: string, name: string) => click(rowButton(alias, name)!);
const showPanel = () => click(screen.getByRole('button', { name: /^Details ·/ }));
const statuses = () =>
  useDetailsQueue.getState().entries.map(({ alias, status }) => [alias, status]);

/** Every search waits for the test to end it or report on it. */
const searchByHand = () => {
  const searches: {
    id: string;
    options: GenerateEmceeOptions;
    find: (fields: GeneratedField[]) => Promise<void>;
    fail: (error: Error) => Promise<void>;
  }[] = [];
  vi.mocked(generateEmceeDetails).mockImplementation(
    (id, options = {}) =>
      new Promise((resolve, reject) => {
        options.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        searches.push({
          id,
          options,
          find: (fields) => act(async () => resolve(fields)),
          fail: (error) => act(async () => reject(error)),
        });
      })
  );
  return searches;
};

describe('Generate Details', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    useDetailsQueue.setState({ entries: [] });
    useFloatingQueue.setState({ open: null });
    vi.mocked(useCurrentUserRole).mockReturnValue('superadmin');
    // One holder at a time, like the browser's Web Locks.
    let last: Promise<unknown> = Promise.resolve();
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: (_name: string, _options: object, work: () => Promise<unknown>) => {
          last = last.then(work);
          return last;
        },
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is only for superadmins', () => {
    vi.mocked(useCurrentUserRole).mockReturnValue('admin');
    showEmcees();
    expect(rowButton('Lucas', 'Generate Details')).toBeNull();
  });

  it('is disabled when no detail is missing', () => {
    const value = 'x';
    showEmcees({
      firstName: value,
      lastName: value,
      shortDescription: value,
      longDescription: value,
      facebook: value,
      instagram: value,
      spotify: value,
      twitter: value,
      youtube: value,
    });
    expect(rowButton('Lucas', 'Generate Details')).toBeDisabled();
    expect(rowButton('Lucas', 'Generate Details')).toHaveAttribute(
      'title',
      'Every detail is already filled in'
    );
  });

  it('queues more emcees while one runs, in order, and shows what Claude is doing', async () => {
    const searches = searchByHand();
    showEmcees();
    expect(screen.queryByRole('button', { name: /^Details ·/ })).toBeNull();
    await press('Lucas', 'Generate Details');
    await press('Siege', 'Add to queue');
    await press('Zaki', 'Add to queue');

    expect(screen.getByRole('button', { name: 'Details · 3 left' })).toBeVisible();
    expect(searches).toHaveLength(1);
    await press('Siege', 'Queued');
    expect(useFloatingQueue.getState().open).toBe('details');
    const entry = screen.getByRole('button', { name: 'Stop Lucas' }).closest('li')!;
    expect(entry).toHaveTextContent('Starting Claude');

    act(() => searches[0].options.onProgress?.({ step: 'searching', target: 'Lucas fliptop' }));
    expect(entry).toHaveTextContent('Searching the web for “Lucas fliptop” · 0:00');
    act(() =>
      searches[0].options.onProgress?.({
        step: 'reading',
        target: 'https://www.fliptop.com.ph/emcees/lucas',
      })
    );
    expect(entry).toHaveTextContent('Reading fliptop.com.ph');

    await searches[0].find(['firstName', 'youtube']);
    expect(screen.getByText('Added First Name, YouTube')).toBeInTheDocument();
    expect(rowButton('Siege', 'Generating')).not.toBeNull();
    await searches[1].find([]);
    expect(screen.getByText(/Nothing certain enough was found/)).toBeInTheDocument();
    expect(searches.map(({ id }) => id)).toEqual(['Lucas', 'Siege', 'Zaki']);
  });

  it('goes on after a failure, shows the reason and can retry it', async () => {
    const searches = searchByHand();
    showEmcees();
    await press('Lucas', 'Generate Details');
    await press('Siege', 'Add to queue');
    await showPanel();
    await searches[0].fail(new Error('Claude: Not logged in'));

    expect(screen.getByText(/Claude: Not logged in/)).toBeInTheDocument();
    await click(screen.getByRole('button', { name: 'Retry Lucas' }));
    expect(statuses()).toEqual([
      ['Siege', 'running'],
      ['Lucas', 'waiting'],
    ]);
  });

  it('stops the running emcee and removes a waiting one, but not during the save', async () => {
    const searches = searchByHand();
    showEmcees();
    await press('Lucas', 'Generate Details');
    await press('Siege', 'Add to queue');
    await press('Zaki', 'Add to queue');
    await showPanel();
    await click(screen.getByRole('button', { name: 'Remove Zaki from the queue' }));
    await click(screen.getByRole('button', { name: 'Stop Lucas' }));

    expect(searches[0].options.signal?.aborted).toBe(true);
    await waitFor(() => expect(searches).toHaveLength(2));
    expect(statuses()).toEqual([['Siege', 'running']]);

    act(() => searches[1].options.onProgress?.({ step: 'saving' }));
    expect(screen.getByRole('button', { name: 'Stop Siege' })).toBeDisabled();
  });

  it('resumes after a reload, the interrupted emcee first', async () => {
    const searches = searchByHand();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { emceeId: 'Lucas', alias: 'Lucas', status: 'running', progress: { step: 'reading' } },
        { emceeId: 'Siege', alias: 'Siege', status: 'waiting' },
      ])
    );
    showEmcees();
    await waitFor(() => expect(searches.map(({ id }) => id)).toEqual(['Lucas']));
    expect(statuses()).toEqual([
      ['Lucas', 'running'],
      ['Siege', 'waiting'],
    ]);
  });

  it('waits for a service that is gone or busy instead of failing', async () => {
    vi.useFakeTimers();
    vi.mocked(generateEmceeDetails)
      .mockRejectedValueOnce(new SearchUnavailableError('The service does not answer.'))
      .mockResolvedValueOnce(['firstName']);
    showEmcees();
    await press('Lucas', 'Generate Details');
    await showPanel();
    expect(screen.getByText(/does not answer. Trying again/)).toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(statuses()).toEqual([['Lucas', 'done']]);
  });

  it('opens a finished emcee for review with the saved details', async () => {
    vi.mocked(generateEmceeDetails).mockResolvedValue(['firstName']);
    vi.mocked(fetchEmcee).mockResolvedValue({ id: 'Lucas', firstName: 'Juan' } as Emcee);
    showEmcees();
    await press('Lucas', 'Generate Details');
    await showPanel();
    await click(screen.getByRole('button', { name: 'Review Lucas' }));

    expect(useEmcee.getState()).toMatchObject({
      openDrawer: true,
      drawerType: 'update',
      updateEmceeFormValues: { firstName: 'Juan' },
    });
    expect(useFloatingQueue.getState().open).toBeNull();
    act(() => useEmcee.getState().resetEmceeStore());
  });

  it('closes its panel when the other queue opens its own', async () => {
    searchByHand();
    showEmcees();
    await press('Lucas', 'Generate Details');
    await showPanel();
    act(() => openPanel('transcription'));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Stop Lucas' })).toBeNull());
  });
});
