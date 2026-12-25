import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { fetchBattleVerses, saveBattleVerses, useBattlesQuery } from '@/api/battles';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import type { UserRole } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import { useGenerateVerse } from '../store/useGenerateVerse';
import { VersesTable } from './VersesTable';

vi.mock('@mantine/modals', () => ({ modals: { openConfirmModal: vi.fn() } }));
vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/components/BattleLive/BattleLive', () => ({ BattleEditorsBadge: () => null }));
vi.mock('@/api/battles', () => ({
  battleKeys: { all: ['battles'] },
  useBattlesQuery: vi.fn(),
  useUpdateBattleFlags: () => ({ mutateAsync: vi.fn() }),
  fetchJudgeNames: vi.fn().mockResolvedValue(new Map()),
  fetchBattleVerses: vi.fn(),
  saveBattleVerses: vi.fn(),
}));

const battle = (id: string, name: string, status: string) => ({
  id,
  name,
  status,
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
  battle('btl_draft', 'Sak Maestro vs Zaito', 'IN_PROGRESS'),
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
        <MantineProvider>
          <VersesTable />
        </MantineProvider>
      </QueryClientProvider>
    </MemoryRouter>
  );
};

const rowOf = (name: string) => screen.getByText(name).closest('tr') as HTMLElement;
const generateButton = (name: string) =>
  within(rowOf(name)).queryByRole('button', { name: 'Generate Verse' });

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
    verses: [],
    verseGroups: [],
    rhymeTags: [],
    references: [],
    emcees: [],
    versesRevision: 3,
    ...overrides,
  }) as Awaited<ReturnType<typeof fetchBattleVerses>>;

/** Clicks Generate Verse on a row and answers its confirmation. */
const generate = async (name: string, answer: 'onConfirm' | 'onCancel' = 'onConfirm') => {
  fireEvent.click(generateButton(name) as HTMLElement);
  const options = vi.mocked(modals.openConfirmModal).mock.lastCall?.[0];
  await act(async () => {
    await options?.[answer]?.();
  });
};

const fetchMock = vi.fn<typeof fetch>();

describe('VersesTable Generate Verse', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', fetchMock);
    useGenerateVerse.setState({ run: null });
    vi.mocked(fetchBattleVerses).mockResolvedValue(storedVerses());
    vi.mocked(saveBattleVerses).mockResolvedValue(4);
    fetchMock.mockImplementation(async () =>
      transcript({ step: 'downloading' }, { step: 'transcribing' }, DONE)
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('offers it to a superadmin on Empty battles only', () => {
    showTable('superadmin');

    expect(generateButton('Loonie vs Abra')).toBeInTheDocument();
    expect(generateButton('BLKD vs Tipsy D')).toBeInTheDocument();
    expect(generateButton('Sak Maestro vs Zaito')).not.toBeInTheDocument();
  });

  it('hides it from admins', () => {
    showTable('admin');

    expect(screen.queryByRole('button', { name: 'Generate Verse' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Edit verses' })).toHaveLength(3);
  });

  it('hides it in a built console', () => {
    vi.stubEnv('DEV', false);
    showTable('superadmin');

    expect(screen.queryByRole('button', { name: 'Generate Verse' })).not.toBeInTheDocument();
  });

  it('downloads and saves nothing when the confirmation is cancelled', async () => {
    showTable('superadmin');
    await generate('Loonie vs Abra', 'onCancel');

    expect(fetchBattleVerses).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(saveBattleVerses).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('saves the transcript as stored lines and refreshes the list', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    showTable('superadmin');
    await generate('Loonie vs Abra');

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
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Edit verses' })
    ).toBeInTheDocument();
  });

  it('shows the step in progress and starts no second generation meanwhile', async () => {
    let finish: (response: Response) => void = () => {};
    fetchMock.mockImplementation(() => new Promise<Response>((resolve) => (finish = resolve)));
    showTable('superadmin');
    await generate('Loonie vs Abra');

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Loonie vs Abra')).toBeInTheDocument();
    expect(within(dialog).getByText('Download audio').closest('button')).toHaveAttribute(
      'aria-current',
      'step'
    );
    expect(generateButton('BLKD vs Tipsy D')).toBeDisabled();

    await generate('BLKD vs Tipsy D');
    await act(() =>
      useGenerateVerse.getState().start({ id: 'btl_other', name: 'BLKD vs Tipsy D' })
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => finish(transcript({ step: 'transcribing' }, DONE)));
    expect(await screen.findByText(/2 lines saved/)).toBeInTheDocument();
    expect(generateButton('BLKD vs Tipsy D')).toBeEnabled();
  });

  it('shows the "changed somewhere else" message when lines were saved meanwhile', async () => {
    vi.mocked(saveBattleVerses).mockRejectedValue({
      message: 'battle_verses_stale: expected revision 3, found 4',
    });
    showTable('superadmin');
    await generate('Loonie vs Abra');

    const dialog = await screen.findByRole('dialog');
    await waitFor(() =>
      expect(within(dialog).getByText('The lines could not be saved')).toBeInTheDocument()
    );
    expect(within(dialog).getByText(/changed somewhere else/)).toBeInTheDocument();
    expect(within(dialog).getByText('No generated lines were saved.')).toBeInTheDocument();
    expect(saveBattleVerses).toHaveBeenCalledTimes(1);
  });

  it('refuses a battle with no video before downloading anything', async () => {
    vi.mocked(fetchBattleVerses).mockResolvedValue(storedVerses({ youtubeId: null }));
    showTable('superadmin');
    await generate('Loonie vs Abra');

    expect(await screen.findByText(/has no YouTube video/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(saveBattleVerses).not.toHaveBeenCalled();
  });

  it('refuses a battle that got lines since the list loaded', async () => {
    vi.mocked(fetchBattleVerses).mockResolvedValue(
      storedVerses({
        verses: [
          { id: 1, uid: 'vln_a', timestamp: 0, roundNumber: 1, speaker: 'Loonie', text: 'Una' },
        ],
      })
    );
    showTable('superadmin');
    await generate('Loonie vs Abra');

    expect(await screen.findByText(/already has verse lines/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(saveBattleVerses).not.toHaveBeenCalled();
  });

  it('says Whisper is not set up and saves nothing', async () => {
    fetchMock.mockImplementation(async () =>
      transcript({
        step: 'error',
        stage: 'setup',
        message: 'Whisper is not set up: WHISPER_CLI_PATH is not set in apps/admin/.env.local.',
      })
    );
    showTable('superadmin');
    await generate('Loonie vs Abra');

    expect(await screen.findByText('Could not start')).toBeInTheDocument();
    expect(screen.getByText(/Whisper is not set up: WHISPER_CLI_PATH/)).toBeInTheDocument();
    expect(saveBattleVerses).not.toHaveBeenCalled();
  });

  it('names the failed step when the transcription fails', async () => {
    fetchMock.mockImplementation(async () =>
      transcript(
        { step: 'downloading' },
        { step: 'transcribing' },
        { step: 'error', stage: 'transcribe', message: 'whisper-cli exited with code 1.' }
      )
    );
    showTable('superadmin');
    await generate('Loonie vs Abra');

    expect(await screen.findByText('The transcription failed')).toBeInTheDocument();
    expect(screen.getByText('whisper-cli exited with code 1.')).toBeInTheDocument();
    expect(saveBattleVerses).not.toHaveBeenCalled();
  });

  it('says no speech was found when the transcript is only noise', async () => {
    fetchMock.mockImplementation(async () =>
      transcript({
        step: 'done',
        maxLength: 60,
        segments: [
          { text: ' [Music]', offsets: { from: 0, to: 4000 } },
          { text: ' (applause)', offsets: { from: 4000, to: 9000 } },
        ],
      })
    );
    showTable('superadmin');
    await generate('Loonie vs Abra');

    expect(await screen.findByText('No speech was found in this video.')).toBeInTheDocument();
    expect(saveBattleVerses).not.toHaveBeenCalled();
  });

  it('stops a running generation without saving', async () => {
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError'))
          );
        })
    );
    showTable('superadmin');
    await generate('Loonie vs Abra');

    fireEvent.click(await screen.findByRole('button', { name: 'Stop' }));

    await waitFor(() => expect(useGenerateVerse.getState().run).toBeNull());
    expect(saveBattleVerses).not.toHaveBeenCalled();
    expect(generateButton('BLKD vs Tipsy D')).toBeEnabled();
  });
});
