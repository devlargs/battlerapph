import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { fetchBattleVerses, type Battle } from '@/api/battles';
import { useJudging } from '../store/useJudging';
import { JudgingModal } from './JudgingModal';

const save = vi.fn();
const EMCEES = [
  { id: 'emc_loonie', alias: 'Loonie' },
  { id: 'emc_ilan', alias: 'Ilan' },
];

vi.mock('@/api/battles', () => ({
  fetchBattleVerses: vi.fn(),
  fetchJudgeNames: async () => new Map([['jdg_toyo', 'Boss Toyo']]),
  useSaveBattleJudging: () => ({ mutateAsync: save, isPending: false }),
}));
vi.mock('@/api/emcees', () => ({
  useEmceeOptionsQuery: (search: string) => ({
    data: EMCEES.filter((emcee) => emcee.alias.toLowerCase().includes(search.toLowerCase())),
    isSuccess: true,
    isFetching: false,
  }),
}));
vi.mock('@/api/judges', () => ({
  findJudgeByName: async (name: string) =>
    name === 'Loonie' ? { id: 'emc_loonie', name: 'Loonie' } : null,
  useJudgesQuery: () => ({ data: { items: [] }, isSuccess: true, isFetching: false }),
}));

const judging = (id: number, speaker: string, text: string) => ({
  id,
  timestamp: 1994 + id * 2,
  roundNumber: 1000,
  speaker,
  text,
});

const open = async (verses: object[] | Error, overrides: Partial<Battle> = {}) => {
  if (verses instanceof Error) {
    vi.mocked(fetchBattleVerses).mockRejectedValue(verses);
  } else {
    vi.mocked(fetchBattleVerses).mockResolvedValue({ verses } as never);
  }
  useJudging.setState({
    battle: {
      id: 'btl_1',
      name: 'Poison13 vs Ilan',
      type: 'ONE_VS_ONE',
      youtubeId: 'zW-HOvPIiMw',
      emcees: [
        { id: 'emc_poison', alias: 'Poison13' },
        { id: 'emc_ilan', alias: 'Ilan' },
      ],
      judging: [],
      ...overrides,
    } as unknown as Battle,
  });
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <MantineProvider env="test">
          <JudgingModal />
        </MantineProvider>
      </QueryClientProvider>
    </MemoryRouter>
  );
  await screen.findByRole('button', { name: 'Save' });
};

const cards = () => screen.getAllByRole('group', { name: /^Judging by/ }).map((c) => within(c));
const vote = (index: number, name: string) =>
  fireEvent.click(cards()[index]!.getByRole('button', { name }));
const clickSave = () =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  });
const pickJudge = async (index: number, search: string, option: string) => {
  const input = cards()[index]!.getByRole('textbox', { name: 'Judge' });
  fireEvent.click(input);
  fireEvent.change(input, { target: { value: search } });
  fireEvent.click(await screen.findByRole('option', { name: option }));
};

describe('JudgingModal', () => {
  beforeEach(() => save.mockReset());

  it('needs only a judge and a vote for a comment from the transcript', async () => {
    await open([
      judging(0, 'Judge 1', 'Round 3 naman,'),
      judging(1, 'Judge 1', 'kay Poison'),
      judging(2, 'Judge 2', 'Ilan ako'),
    ]);
    expect(cards()).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Watch 33:14–33:16' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=zW-HOvPIiMw&t=1994s'
    );
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

    await pickJudge(0, 'Loon', 'Loonie');
    vote(0, 'Ilan');
    vote(0, 'Poison13');
    expect(screen.getByText(/^1 comment from the transcript not filled in/)).toBeInTheDocument();
    await clickSave();

    expect(save).toHaveBeenCalledWith({
      battleId: 'btl_1',
      judging: [
        {
          judgeId: 'emc_loonie',
          alias: 'Loonie',
          content: 'Round 3 naman, kay Poison',
          votedFor: ['emc_poison'],
        },
      ],
    });
    await waitFor(() => expect(useJudging.getState().battle).toBeNull());
  });

  it('adds a new name but never offers a battler', async () => {
    await open([judging(0, 'Judge 1', 'Kay Ilan')]);
    const input = cards()[0]!.getByRole('textbox', { name: 'Judge' });
    fireEvent.click(input);
    fireEvent.change(input, { target: { value: 'Ilan' } });
    expect(await screen.findByText('Nobody else to pick by that name')).toBeInTheDocument();

    await pickJudge(0, 'Aklas', 'Add “Aklas”');
    vote(0, 'Ilan');
    await clickSave();
    expect(save.mock.calls[0]![0].judging[0]).toMatchObject({ judgeId: null, alias: 'Aklas' });
  });

  it('fills in a named speaker and says when the vote is missing', async () => {
    await open([judging(0, 'Loonie', 'Kay Ilan')]);
    const judge = cards()[0]!.getByRole('textbox', { name: 'Judge' });
    expect(judge).toHaveValue('Loonie');

    fireEvent.change(cards()[0]!.getByRole('textbox', { name: 'Comment' }), {
      target: { value: 'Kay Ilan po' },
    });
    await clickSave();
    expect(screen.getByText('Pick who they voted for')).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
  });

  it('edits a saved judge and does not list their comment twice', async () => {
    await open([judging(0, 'Judge 1', 'Kay Ilan'), judging(1, 'Judge 2', 'Poison to')], {
      judging: [{ judgeId: 'jdg_toyo', content: 'Kay Ilan', votedFor: ['emc_ilan'] }],
    });
    expect(cards()).toHaveLength(2);
    expect(cards()[0]!.getByRole('textbox', { name: 'Judge' })).toHaveValue('Boss Toyo');

    vote(0, 'Poison13');
    await clickSave();
    expect(save.mock.calls[0]![0].judging).toEqual([
      { judgeId: 'jdg_toyo', alias: 'Boss Toyo', content: 'Kay Ilan', votedFor: ['emc_poison'] },
    ]);
  });

  it('starts with an empty card and a hint without judging lines', async () => {
    await open([]);
    expect(cards()).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Edit verses' })).toBeInTheDocument();
  });

  it('keeps saved judges editable when the transcript fails to load', async () => {
    await open(new Error('offline'), {
      judging: [{ judgeId: 'jdg_toyo', content: 'Kay Ilan', votedFor: ['emc_ilan'] }],
    });
    expect(screen.getByText(/^The transcript could not be loaded/)).toBeInTheDocument();
    expect(cards()).toHaveLength(1);
  });
});
