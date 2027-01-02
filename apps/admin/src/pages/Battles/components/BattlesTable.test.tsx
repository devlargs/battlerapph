import { QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { fetchBattleVerses, saveBattleVerses, useBattlesQuery } from '@/api/battles';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { TranscriptionQueue } from '@/pages/Verses/components/TranscriptionQueue';
import {
  clearFinished,
  startTranscriptionQueue,
  UNAVAILABLE_RETRY_MS,
  useTranscriptionQueue,
  type QueueEntry,
} from '@/pages/Verses/store/useTranscriptionQueue';
import type { UserRole } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import { BattlesTable } from './BattlesTable';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/components/BattleLive/BattleLive', () => ({ BattleEditorsBadge: () => null }));
vi.mock('./SetFeaturedBattleModal', () => ({ SetFeaturedBattleModal: () => null }));
vi.mock('@/api/battles', () => ({
  battleKeys: { all: ['battles'] },
  useBattlesQuery: vi.fn(),
  useUpdateBattleFlags: () => ({ mutateAsync: vi.fn() }),
  useDeleteBattle: () => ({ mutateAsync: vi.fn() }),
  fetchBattleVerses: vi.fn(),
  saveBattleVerses: vi.fn(),
}));

const battle = (
  id: string,
  name: string,
  status: string,
  youtubeId: string | null = 'zW-HOvPIiMw'
) => ({
  id,
  name,
  status,
  youtubeId,
  youtubeVideoUrls: [],
  type: 'ONE_VS_ONE',
  event: null,
  winners: [],
  promo: false,
  verseIsComplete: false,
  judging: [],
  emcees: [],
  createdBy: null,
  updatedBy: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
});

const ROWS = [
  battle('btl_new', 'Loonie vs Abra', 'EMPTY'),
  battle('btl_other', 'BLKD vs Tipsy D', 'EMPTY'),
  battle('btl_third', 'Mhot vs Sur Henyo', 'EMPTY'),
  battle('btl_draft', 'Sak Maestro vs Zaito', 'IN_PROGRESS'),
  battle('btl_no_video', 'Jabo vs Baltz', 'EMPTY', null),
];

const showTable = (role: UserRole) => {
  useLoginStore.setState({
    status: 'signed-in',
    currentUser: { id: 'user_1', name: 'Tester', email: 'tester@example.com', role },
  });
  vi.mocked(useBattlesQuery).mockReturnValue({
    data: { items: ROWS, pageInfo: { totalPages: 1, totalCount: ROWS.length } },
    isLoading: false,
  } as unknown as ReturnType<typeof useBattlesQuery>);
  render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <MantineProvider env="test">
          <BattlesTable />
          {role === 'superadmin' && <TranscriptionQueue />}
        </MantineProvider>
      </QueryClientProvider>
    </MemoryRouter>
  );
};

const rowOf = (name: string) => screen.getByText(name).closest('tr') as HTMLElement;
const rowButton = (battleName: string, name: string) =>
  within(rowOf(battleName)).queryByRole('button', { name });

/** What the local dev server answers, one JSON line per step. */
const transcript = (...lines: object[]) =>
  new Response(lines.map((line) => `${JSON.stringify(line)}\n`).join(''), {
    headers: { 'Content-Type': 'application/x-ndjson' },
  });

const DONE = {
  step: 'done',
  maxLength: 60,
  segments: [
    { text: ' [Music]', offsets: { from: 0, to: 4000 } },
    { text: ' Ako ang hari.', offsets: { from: 12340, to: 14000 } },
    { text: ' Ikaw ay talo', offsets: { from: 14000, to: 16500 } },
  ],
};

const storedVerses = (overrides: object = {}) =>
  ({
    id: 'btl_new',
    name: 'Loonie vs Abra',
    slug: 'loonie-vs-abra',
    youtubeId: 'zW-HOvPIiMw',
    promo: false,
    verseIsComplete: false,
    verses: [],
    verseGroups: [],
    rhymeTags: [],
    references: [],
    emcees: [],
    versesRevision: 3,
    ...overrides,
  }) as Awaited<ReturnType<typeof fetchBattleVerses>>;

const click = async (element: HTMLElement | null) => {
  await act(async () => {
    fireEvent.click(element as HTMLElement);
  });
};
const generate = (name: string) => click(rowButton(name, 'Generate Verse'));
const addToQueue = (name: string) => click(rowButton(name, 'Add to queue'));
const openPanel = () => click(screen.getByRole('button', { name: /^Queue ·/ }));

const entries = () => useTranscriptionQueue.getState().entries;
const statuses = () => entries().map(({ battleId, status }) => [battleId, status]);
const store = (stored: Partial<QueueEntry>[]) =>
  localStorage.setItem('admin:transcription-queue', JSON.stringify(stored));

/** One holder at a time, like the browser's Web Locks. */
const fakeLocks = () => {
  let last: Promise<unknown> = Promise.resolve();
  return {
    request: (_name: string, { signal }: { signal: AbortSignal }, work: () => Promise<unknown>) => {
      last = last.then(() => (signal.aborted ? undefined : work()));
      return last;
    },
  };
};

/** Answers each transcription request by hand, in the order they arrive. */
const answerByHand = () => {
  const answers: ((response: Response) => void)[] = [];
  fetchMock.mockImplementation(
    (_url, init) =>
      new Promise<Response>((resolve, reject) => {
        answers.push(resolve);
        init?.signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError'))
        );
      })
  );
  return (index: number, ...steps: object[]) =>
    act(async () => answers[index](transcript(...steps)));
};

const fetchMock = vi.fn<typeof fetch>();

describe('Generate Verse', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useTranscriptionQueue.setState({ entries: [], pause: null });
    vi.stubGlobal('fetch', fetchMock);
    Object.defineProperty(navigator, 'locks', { configurable: true, value: fakeLocks() });
    vi.mocked(fetchBattleVerses).mockResolvedValue(storedVerses());
    vi.mocked(saveBattleVerses).mockReset().mockResolvedValue(4);
    fetchMock.mockImplementation(async () =>
      transcript({ step: 'downloading' }, { step: 'transcribing' }, DONE)
    );
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('offers it to a superadmin on Empty battles only', () => {
    showTable('superadmin');

    expect(rowButton('Loonie vs Abra', 'Generate Verse')).toBeInTheDocument();
    expect(rowButton('BLKD vs Tipsy D', 'Generate Verse')).toBeInTheDocument();
    expect(rowButton('Sak Maestro vs Zaito', 'Generate Verse')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Queue ·/ })).not.toBeInTheDocument();
  });

  it('disables it on a battle with no YouTube video, also while the queue is active', async () => {
    answerByHand();
    showTable('superadmin');

    expect(rowButton('Loonie vs Abra', 'Generate Verse')).toBeEnabled();
    expect(rowButton('Jabo vs Baltz', 'Generate Verse')).toBeDisabled();
    expect(rowButton('Jabo vs Baltz', 'Generate Verse')).toHaveAttribute(
      'title',
      'No YouTube video yet'
    );

    await generate('Loonie vs Abra');
    expect(rowButton('BLKD vs Tipsy D', 'Add to queue')).toBeEnabled();
    expect(rowButton('Jabo vs Baltz', 'Add to queue')).toBeDisabled();

    await addToQueue('Jabo vs Baltz');
    expect(entries().map(({ battleId }) => battleId)).toEqual(['btl_new']);
  });

  it('hides it from admins', () => {
    showTable('admin');

    expect(screen.queryByRole('button', { name: 'Generate Verse' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('group', { name: /^Actions for/ })).toHaveLength(5);
  });

  it('hides it in a built console', () => {
    vi.stubEnv('DEV', false);
    showTable('superadmin');

    expect(screen.queryByRole('button', { name: 'Generate Verse' })).not.toBeInTheDocument();
  });

  it('saves the transcript as stored lines and refreshes the list', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    showTable('superadmin');
    await generate('Loonie vs Abra');
    await openPanel();

    expect(await screen.findByText(/2 lines saved/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/__dev/generate-verse',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ youtubeId: 'zW-HOvPIiMw' }),
      })
    );
    expect(saveBattleVerses).toHaveBeenCalledWith('btl_new', {
      expectedRevision: 3,
      verses: [
        {
          id: 1,
          uid: expect.stringMatching(/^vln_/),
          timestamp: 12.34,
          roundNumber: null,
          speaker: 'Unassigned',
          text: 'Ako ang hari',
        },
        {
          id: 2,
          uid: expect.stringMatching(/^vln_/),
          timestamp: 14,
          roundNumber: null,
          speaker: 'Unassigned',
          text: 'Ikaw ay talo',
        },
      ],
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['battles'] });
    expect(
      screen.getByRole('button', { name: 'Edit verses of Loonie vs Abra' })
    ).toBeInTheDocument();
  });

  it('names the part of the video that got no lines', async () => {
    fetchMock.mockResolvedValue(transcript({ ...DONE, from: 0, to: 2125.86 }));
    showTable('superadmin');
    await generate('Loonie vs Abra');
    await openPanel();

    expect(await screen.findByText('No lines from 0:14 to 35:25.')).toBeInTheDocument();
    expect(screen.getByText(/2 lines saved/)).toBeInTheDocument();
    expect(saveBattleVerses).toHaveBeenCalledTimes(1);
  });

  it('queues more battles while one runs and transcribes them one at a time, in order', async () => {
    const answer = answerByHand();
    showTable('superadmin');
    await generate('Loonie vs Abra');

    expect(rowButton('Loonie vs Abra', 'Generating')).toBeEnabled();
    await addToQueue('Mhot vs Sur Henyo');
    await addToQueue('BLKD vs Tipsy D');
    expect(rowButton('Mhot vs Sur Henyo', 'Queued')).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Queue · 3 left' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await openPanel();
    expect(screen.getByText(/Downloading audio/)).toBeInTheDocument();
    expect(screen.getAllByText('Waiting')).toHaveLength(2);

    await answer(0, DONE);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(statuses()).toEqual([
      ['btl_new', 'done'],
      ['btl_third', 'running'],
      ['btl_other', 'waiting'],
    ]);

    await answer(1, DONE);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    await answer(2, DONE);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Queue · 3 done' })).toBeInTheDocument()
    );
    expect(vi.mocked(saveBattleVerses).mock.calls.map(([id]) => id)).toEqual([
      'btl_new',
      'btl_third',
      'btl_other',
    ]);

    await click(screen.getByRole('button', { name: 'Clear finished' }));
    expect(screen.queryByRole('button', { name: /^Queue ·/ })).not.toBeInTheDocument();
  });

  it('goes on after a failed battle and can retry it', async () => {
    const answer = answerByHand();
    showTable('superadmin');
    await generate('Loonie vs Abra');
    await addToQueue('BLKD vs Tipsy D');
    await openPanel();

    await answer(
      0,
      { step: 'transcribing' },
      { step: 'error', stage: 'transcribe', message: 'whisper-cli exited with code 1.' }
    );
    expect(await screen.findByText('The transcription failed.')).toBeInTheDocument();
    expect(screen.getByText(/whisper-cli exited with code 1\./)).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    await click(screen.getByRole('button', { name: 'Retry Loonie vs Abra' }));
    expect(statuses()).toEqual([
      ['btl_other', 'running'],
      ['btl_new', 'waiting'],
    ]);
  });

  it('stops the running battle without saving it and starts the next', async () => {
    answerByHand();
    showTable('superadmin');
    await generate('Loonie vs Abra');
    await addToQueue('BLKD vs Tipsy D');
    await openPanel();
    await click(screen.getByRole('button', { name: 'Stop Loonie vs Abra' }));

    await waitFor(() => expect(statuses()).toEqual([['btl_other', 'running']]));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(saveBattleVerses).not.toHaveBeenCalled();
    expect(rowButton('Loonie vs Abra', 'Add to queue')).toBeInTheDocument();
  });

  it('removes a waiting battle', async () => {
    answerByHand();
    showTable('superadmin');
    await generate('Loonie vs Abra');
    await addToQueue('BLKD vs Tipsy D');
    await openPanel();
    await click(screen.getByRole('button', { name: 'Remove BLKD vs Tipsy D from the queue' }));

    expect(statuses()).toEqual([['btl_new', 'running']]);
  });

  it('cannot be stopped while the lines are being saved', async () => {
    vi.mocked(saveBattleVerses).mockReturnValue(new Promise(() => {}));
    showTable('superadmin');
    await generate('Loonie vs Abra');
    await openPanel();

    expect(await screen.findByText(/Saving lines/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stop Loonie vs Abra' })).toBeDisabled();
  });

  it('resumes a stored queue after a reload, the interrupted battle first', async () => {
    answerByHand();
    store([
      { battleId: 'btl_new', battleName: 'Loonie vs Abra', status: 'running', step: 'saving' },
      { battleId: 'btl_other', battleName: 'BLKD vs Tipsy D', status: 'waiting' },
    ]);
    showTable('superadmin');

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(entries()[0]).toMatchObject({
      battleId: 'btl_new',
      status: 'running',
      step: 'downloading',
    });
    expect(entries()[1]).toMatchObject({ battleId: 'btl_other', status: 'waiting' });
  });

  it('waits for a service that is gone or busy instead of failing the queue', async () => {
    vi.useFakeTimers();
    fetchMock
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(new Response('{}', { status: 409 }));
    showTable('superadmin');
    await generate('Loonie vs Abra');
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(entries()[0]).toMatchObject({
      status: 'running',
      onHold: expect.stringContaining('does not answer'),
    });

    await act(() => vi.advanceTimersByTimeAsync(UNAVAILABLE_RETRY_MS));
    expect(entries()[0]).toMatchObject({
      status: 'running',
      onHold: expect.stringContaining('busy'),
    });

    await act(() => vi.advanceTimersByTimeAsync(UNAVAILABLE_RETRY_MS));
    expect(entries()[0]).toMatchObject({ status: 'done', lineCount: 2 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  describe('when YouTube blocks downloads', () => {
    const MINUTE = 60_000;
    const blocked = async () =>
      transcript(
        { step: 'downloading' },
        { step: 'error', stage: 'blocked', message: 'YouTube is refusing downloads.' }
      );
    const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
    const bothWaiting = [
      ['btl_new', 'waiting'],
      ['btl_other', 'waiting'],
    ];
    const showQueue = async () => {
      store([
        { battleId: 'btl_new', battleName: 'Loonie vs Abra', status: 'waiting' },
        { battleId: 'btl_other', battleName: 'BLKD vs Tipsy D', status: 'waiting' },
      ]);
      showTable('superadmin');
      await pass(0);
    };

    beforeEach(() => {
      vi.useFakeTimers();
    });

    it('pauses the queue in order, waits longer each time and goes on by itself', async () => {
      fetchMock.mockImplementation(blocked);
      await showQueue();
      expect(statuses()).toEqual(bothWaiting);

      let requests = 1;
      for (const minutes of [15, 30, 60, 60]) {
        await pass(minutes * MINUTE - 2000);
        expect(fetchMock).toHaveBeenCalledTimes(requests);
        await pass(2000);
        requests += 1;
        expect(fetchMock).toHaveBeenCalledTimes(requests);
        expect(statuses()).toEqual(bothWaiting);
      }

      fetchMock.mockImplementation(async () => transcript({ step: 'transcribing' }, DONE));
      await pass(60 * MINUTE);
      expect(statuses()).toEqual([
        ['btl_new', 'done'],
        ['btl_other', 'done'],
      ]);
      expect(localStorage.getItem('admin:transcription-queue-pause')).toBeNull();
    });

    it('starts again from 15 minutes once a download went through', async () => {
      fetchMock
        .mockImplementationOnce(blocked)
        .mockImplementationOnce(async () => transcript({ step: 'transcribing' }, DONE))
        .mockImplementation(blocked);
      await showQueue();
      await pass(15 * MINUTE);
      expect(statuses()).toEqual([
        ['btl_new', 'done'],
        ['btl_other', 'waiting'],
      ]);
      expect(useTranscriptionQueue.getState().pause).toMatchObject({ refusals: 1 });
    });

    it('shows the pause and tries again on request', async () => {
      fetchMock.mockImplementationOnce(blocked);
      await showQueue();
      await click(screen.getByRole('button', { name: 'Paused · 2 left' }));
      expect(screen.getByText(/YouTube is refusing downloads for now/)).toBeInTheDocument();

      answerByHand();
      await click(screen.getByRole('button', { name: 'Try now' }));
      await pass(0);
      expect(statuses()[0]).toEqual(['btl_new', 'running']);
      expect(screen.getByRole('button', { name: 'Queue · 2 left' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Try now' })).not.toBeInTheDocument();
    });

    it('stays paused over a reload and while battles are added or removed', async () => {
      fetchMock.mockImplementation(blocked);
      await showQueue();
      const { pause } = useTranscriptionQueue.getState();
      await addToQueue('Mhot vs Sur Henyo');
      await act(async () => cleanup());
      useTranscriptionQueue.setState({ entries: [], pause: null });
      showTable('superadmin');
      await pass(5 * MINUTE);

      expect(useTranscriptionQueue.getState().pause).toEqual(pause);
      await click(screen.getByRole('button', { name: /^Paused ·/ }));
      await click(screen.getByRole('button', { name: 'Remove Loonie vs Abra from the queue' }));
      await pass(MINUTE);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('starts straight away again once nothing was waiting any more', async () => {
      fetchMock.mockImplementationOnce(blocked);
      await showQueue();
      await click(screen.getByRole('button', { name: /^Paused ·/ }));
      await click(screen.getByRole('button', { name: 'Remove Loonie vs Abra from the queue' }));
      await click(screen.getByRole('button', { name: 'Remove BLKD vs Tipsy D from the queue' }));
      expect(useTranscriptionQueue.getState().pause).toBeNull();

      await generate('Mhot vs Sur Henyo');
      await pass(0);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('fails only the battle when the refusal is about its video', async () => {
      fetchMock.mockImplementationOnce(async () =>
        transcript({ step: 'error', stage: 'download', message: 'Sign in to confirm your age.' })
      );
      await showQueue();
      expect(statuses()).toEqual([
        ['btl_new', 'failed'],
        ['btl_other', 'done'],
      ]);
    });
  });

  it('works in one tab only and lets the other take over', async () => {
    answerByHand();
    showTable('superadmin');
    const closeSecondTab = startTranscriptionQueue();
    await generate('Loonie vs Abra');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    await act(async () => cleanup());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(statuses()).toEqual([['btl_new', 'running']]);
    closeSecondTab();
  });

  it('stops when another tab removes the running battle', async () => {
    answerByHand();
    showTable('superadmin');
    await generate('Loonie vs Abra');
    store([]);
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'admin:transcription-queue' }));
    });

    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(entries()).toEqual([]);
    act(clearFinished);
  });

  it.each([
    [
      'lines were saved meanwhile',
      () =>
        vi.mocked(saveBattleVerses).mockRejectedValue({
          message: 'battle_verses_stale: expected revision 3, found 4',
        }),
      /changed somewhere else/,
      1,
    ],
    [
      'the battle has no video',
      () => vi.mocked(fetchBattleVerses).mockResolvedValue(storedVerses({ youtubeId: null })),
      /has no YouTube video/,
      0,
    ],
    [
      'the battle got lines while it waited',
      () =>
        vi.mocked(fetchBattleVerses).mockResolvedValue(
          storedVerses({
            verses: [
              { id: 1, uid: 'vln_a', timestamp: 0, roundNumber: 1, speaker: 'Loonie', text: 'Una' },
            ],
          })
        ),
      /already has verse lines/,
      0,
    ],
    [
      'Whisper is not set up',
      () =>
        fetchMock.mockImplementation(async () =>
          transcript({
            step: 'error',
            stage: 'setup',
            message: 'Whisper is not set up: WHISPER_CLI_PATH is not set.',
          })
        ),
      /Whisper is not set up: WHISPER_CLI_PATH/,
      1,
    ],
    [
      'the transcript is only noise',
      () =>
        fetchMock.mockImplementation(async () =>
          transcript({
            step: 'done',
            maxLength: 60,
            segments: [{ text: ' [Music]', offsets: { from: 0, to: 4000 } }],
          })
        ),
      /No speech was found/,
      1,
    ],
  ])('marks the battle failed when %s', async (_case, arrange, message, requests) => {
    arrange();
    showTable('superadmin');
    await generate('Loonie vs Abra');
    await openPanel();

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Queue · 1 failed' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(requests);
  });
});
