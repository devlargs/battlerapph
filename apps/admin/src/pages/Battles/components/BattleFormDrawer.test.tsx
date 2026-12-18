import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@/test-utils';
import { useBattle, type UpdateBattleFormInput } from '../store/useBattle';
import { BattleFormDrawer } from './BattleFormDrawer';

const saveBattle = vi.fn();

vi.mock('@/api/battles', () => ({
  useSaveBattle: () => ({ mutateAsync: saveBattle, isPending: false }),
  useEventMainBattlesQuery: () => ({ data: [], isFetching: false }),
}));

vi.mock('@/api/emcees', () => ({
  useEmceesByIdsQuery: () => ({ data: undefined }),
}));

vi.mock('@/components/@lib/select/EmceeSelect/EmceeSelect', () => ({
  EmceeSelect: () => null,
}));

vi.mock('@/components/@lib/select/EventSelect/EventSelect', () => ({
  EventSelect: () => null,
}));

const battle: UpdateBattleFormInput = {
  id: 'btl_1',
  name: 'Apoc vs Batas vs BLKD vs Goriong Talas vs Tweng',
  type: 'ROYAL_RUMBLE',
  event: 'evt_1',
  emcees: ['emc_1', 'emc_2', 'emc_3', 'emc_4', 'emc_5'],
  winners: ['emc_1'],
  youtubeVideoUrls: ['https://www.youtube.com/watch?v=LNA4QzZzrEM'],
  promo: false,
  isComplete: false,
  partOf: '',
  partNumber: null,
  image: null,
};

const openUpdate = (values: UpdateBattleFormInput) => {
  useBattle.setState({ openDrawer: true, drawerType: 'update', updateBattleFormValues: values });
  render(<BattleFormDrawer />);
};

const findPromoSwitch = async () => {
  await screen.findByRole('button', { name: 'Update Battle' });
  const input = document.querySelector<HTMLInputElement>('input#promo');
  expect(input).not.toBeNull();
  return input!;
};

describe('BattleFormDrawer promo', () => {
  beforeEach(() => {
    saveBattle.mockReset().mockResolvedValue({});
  });

  it('lets an existing battle be made promo, dropping its winners', async () => {
    openUpdate(battle);
    const promo = await findPromoSwitch();
    expect(promo).not.toBeChecked();
    expect(screen.getByText(/removes the winners and judging/)).toBeInTheDocument();

    fireEvent.click(promo);
    fireEvent.click(screen.getByRole('button', { name: 'Update Battle' }));

    await waitFor(() => expect(saveBattle).toHaveBeenCalledTimes(1));
    const [variables] = saveBattle.mock.calls[0];
    expect(variables.id).toBe('btl_1');
    expect(variables.input.promo).toBe(true);
    expect(variables.winnerIds).toEqual([]);
  });

  it('lets a promo battle be switched back, showing the winners again', async () => {
    openUpdate({ ...battle, promo: true, winners: [] });
    const promo = await findPromoSwitch();
    expect(promo).toBeChecked();
    expect(screen.queryByPlaceholderText('Select winner(s)')).not.toBeInTheDocument();

    fireEvent.click(promo);

    expect(await screen.findByPlaceholderText('Select winner(s)')).toBeInTheDocument();
  });

  it('has no promo switch on a part, which follows its main battle', async () => {
    openUpdate({ ...battle, winners: [], partOf: 'btl_main', partNumber: 2 });
    await screen.findByRole('button', { name: 'Update Battle' });
    expect(document.querySelector('input#promo')).not.toBeInTheDocument();
  });
});
