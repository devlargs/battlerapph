import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@/test-utils';
import { useBattle, type UpdateBattleFormInput } from '../store/useBattle';
import { BattleFormDrawer } from './BattleFormDrawer';

const saveBattle = vi.fn();
let linkedParts: { id: string; name: string; slug: string | null; partNumber: number }[] = [];

vi.mock('@/api/battles', () => ({
  useSaveBattle: () => ({ mutateAsync: saveBattle, isPending: false }),
  useEventMainBattlesQuery: () => ({ data: [], isFetching: false }),
  useBattlePartsQuery: () => ({ data: linkedParts }),
}));

let eventDate: string | null = null;

vi.mock('@/api/events', () => ({
  useEventDateQuery: () => ({ data: eventDate }),
}));

vi.mock('@/api/emcees', () => ({
  useEmceesByIdsQuery: () => ({ data: undefined }),
}));

vi.mock('@/components/@lib/select/EmceeSelect/EmceeSelect', () => ({
  EmceeSelect: () => null,
}));

vi.mock('@/components/@lib/select/EventSelect/EventSelect', () => ({
  EventSelect: ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
    <button type="button" data-testid="event-select" onClick={() => onChange('evt_2')}>
      {value}
    </button>
  ),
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
  isMainEvent: false,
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

describe('BattleFormDrawer part of', () => {
  beforeEach(() => {
    eventDate = null;
    linkedParts = [];
  });

  const partOfField = () => screen.queryByText('Part of');

  it('shows "Part of" for an event held in 2010–2011', async () => {
    eventDate = '2011-03-12T00:00:00+00:00';
    openUpdate(battle);
    await screen.findByRole('button', { name: 'Update Battle' });
    expect(partOfField()).toBeInTheDocument();
  });

  it('uses the Philippine date, so New Year 2010 counts', async () => {
    eventDate = '2009-12-31T16:00:00+00:00';
    openUpdate(battle);
    await screen.findByRole('button', { name: 'Update Battle' });
    expect(partOfField()).toBeInTheDocument();
  });

  it('hides "Part of" for an event from another year', async () => {
    eventDate = '2018-06-01T00:00:00+00:00';
    openUpdate(battle);
    await screen.findByRole('button', { name: 'Update Battle' });
    expect(partOfField()).not.toBeInTheDocument();
  });

  it('hides "Part of" for an event without a date', async () => {
    openUpdate(battle);
    await screen.findByRole('button', { name: 'Update Battle' });
    expect(partOfField()).not.toBeInTheDocument();
  });

  it('keeps "Part of" on an existing part from another year so it can be unlinked', async () => {
    eventDate = '2018-06-01T00:00:00+00:00';
    openUpdate({ ...battle, winners: [], partOf: 'btl_main', partNumber: 2 });
    await screen.findByRole('button', { name: 'Update Battle' });
    expect(partOfField()).toBeInTheDocument();
  });

  it('lists the parts linked to a main battle', async () => {
    eventDate = '2010-03-19T16:00:00+00:00';
    linkedParts = [{ id: 'btl_2', name: 'Dello vs Batas pt. 2', slug: null, partNumber: 2 }];
    openUpdate({ ...battle, name: 'Dello vs Batas pt. 1' });
    await screen.findByRole('button', { name: 'Update Battle' });
    expect(screen.getByText('Part 1 of a battle uploaded in parts')).toBeInTheDocument();
    expect(screen.getByText('Part 2: Dello vs Batas pt. 2')).toBeInTheDocument();
    expect(partOfField()).not.toBeInTheDocument();
  });
});

describe('BattleFormDrawer event', () => {
  beforeEach(() => {
    eventDate = null;
    linkedParts = [];
    saveBattle.mockReset().mockResolvedValue({});
  });

  it('shows the current event and format when updating', async () => {
    openUpdate(battle);
    await screen.findByRole('button', { name: 'Update Battle' });
    expect(screen.getByTestId('event-select')).toHaveTextContent('evt_1');
    expect(document.querySelector<HTMLInputElement>('input#type')?.value).toBe('Royal Rumble');
    expect(screen.getByText(/Changing the type removes the judging/)).toBeInTheDocument();
  });

  it('sends a changed format with the emcees and winners', async () => {
    // Mounted closed, then opened, as on the Battles page.
    useBattle.setState({ openDrawer: false });
    render(<BattleFormDrawer />);
    act(() => {
      useBattle.setState({
        openDrawer: true,
        drawerType: 'update',
        updateBattleFormValues: { ...battle, type: 'ONE_VS_ONE', emcees: ['emc_1', 'emc_2'] },
      });
    });
    await screen.findByRole('button', { name: 'Update Battle' });

    await userEvent.click(screen.getByRole('textbox', { name: /battle type/i }));
    await userEvent.click(await screen.findByRole('option', { name: /1 on 1 on 1/, hidden: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Update Battle' }));

    await waitFor(() => expect(saveBattle).toHaveBeenCalledTimes(1));
    const [variables] = saveBattle.mock.calls[0];
    expect(variables.input).toEqual({ type: 'ONE_VS_ONE_VS_ONE' });
    expect(variables.emceeIds).toEqual(['emc_1', 'emc_2']);
    expect(variables.winnerIds).toEqual(['emc_1']);
  });

  it('moves an existing battle to another event, keeping its winners', async () => {
    // Mounted closed, then opened, as on the Battles page.
    useBattle.setState({ openDrawer: false });
    render(<BattleFormDrawer />);
    act(() => {
      useBattle.setState({
        openDrawer: true,
        drawerType: 'update',
        updateBattleFormValues: battle,
      });
    });
    await screen.findByRole('button', { name: 'Update Battle' });

    fireEvent.click(screen.getByTestId('event-select'));
    fireEvent.click(screen.getByRole('button', { name: 'Update Battle' }));

    await waitFor(() => expect(saveBattle).toHaveBeenCalledTimes(1));
    const [variables] = saveBattle.mock.calls[0];
    expect(variables.id).toBe('btl_1');
    expect(variables.input).toEqual({ eventId: 'evt_2' });
    expect(variables.winnerIds).toEqual(['emc_1']);
  });
});

describe('BattleFormDrawer complete', () => {
  beforeEach(() => {
    saveBattle.mockReset().mockResolvedValue({});
  });

  it('has no Complete switch when creating a battle', async () => {
    useBattle.setState({ openDrawer: true, drawerType: 'create' });
    render(<BattleFormDrawer />);
    await screen.findByRole('button', { name: 'Create Battle' });
    expect(document.querySelector('input#promo')).toBeInTheDocument();
    expect(document.querySelector('input#isComplete')).not.toBeInTheDocument();
  });

  it('lets an existing battle be marked complete', async () => {
    openUpdate(battle);
    await screen.findByRole('button', { name: 'Update Battle' });

    fireEvent.click(document.querySelector('input#isComplete')!);
    fireEvent.click(screen.getByRole('button', { name: 'Update Battle' }));

    await waitFor(() => expect(saveBattle).toHaveBeenCalledTimes(1));
    expect(saveBattle.mock.calls[0][0].input).toEqual({ isComplete: true });
  });
});

describe('BattleFormDrawer main event', () => {
  beforeEach(() => {
    linkedParts = [];
    saveBattle.mockReset().mockResolvedValue({});
  });

  const mainEventSwitch = () => document.querySelector<HTMLInputElement>('input#isMainEvent');

  // Mounted closed, then opened, as on the Battles page.
  const openFromPage = async (values: UpdateBattleFormInput) => {
    useBattle.setState({ openDrawer: false });
    render(<BattleFormDrawer />);
    act(() => {
      useBattle.setState({
        openDrawer: true,
        drawerType: 'update',
        updateBattleFormValues: values,
      });
    });
    await screen.findByRole('button', { name: 'Update Battle' });
  };

  const submittedInput = async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Update Battle' }));
    await waitFor(() => expect(saveBattle).toHaveBeenCalledTimes(1));
    return saveBattle.mock.calls[0][0].input;
  };

  it('is offered, and off, when creating a battle', async () => {
    useBattle.setState({ openDrawer: true, drawerType: 'create' });
    render(<BattleFormDrawer />);
    await screen.findByRole('button', { name: 'Create Battle' });
    expect(mainEventSwitch()).not.toBeChecked();
  });

  it('makes an existing battle the main event', async () => {
    await openFromPage(battle);
    fireEvent.click(mainEventSwitch()!);
    expect(await submittedInput()).toEqual({ isMainEvent: true });
  });

  it('switches off when the battle moves to another event', async () => {
    await openFromPage({ ...battle, isMainEvent: true });
    expect(mainEventSwitch()).toBeChecked();
    fireEvent.click(screen.getByTestId('event-select'));
    await waitFor(() => expect(mainEventSwitch()).not.toBeChecked());
    expect(await submittedInput()).toEqual({ eventId: 'evt_2', isMainEvent: false });
  });

  it('is sent with the move when switched on again', async () => {
    await openFromPage({ ...battle, isMainEvent: true });
    fireEvent.click(screen.getByTestId('event-select'));
    await waitFor(() => expect(mainEventSwitch()).not.toBeChecked());
    fireEvent.click(mainEventSwitch()!);
    expect(await submittedInput()).toEqual({ eventId: 'evt_2', isMainEvent: true });
  });

  it('is not offered on a later part', async () => {
    await openFromPage({ ...battle, winners: [], partOf: 'btl_main', partNumber: 2 });
    expect(mainEventSwitch()).not.toBeInTheDocument();
  });
});

describe('BattleFormDrawer no video yet', () => {
  beforeEach(() => {
    linkedParts = [];
    saveBattle.mockReset().mockResolvedValue({});
  });

  const noVideoSwitch = () => document.querySelector<HTMLInputElement>('input#noVideoYet')!;
  const linkField = () => screen.queryByText('Youtube Video URLs');

  // Mounted closed, then opened, as on the Battles page.
  const openFromPage = async (values?: UpdateBattleFormInput) => {
    useBattle.setState({ openDrawer: false });
    render(<BattleFormDrawer />);
    act(() => {
      useBattle.setState(
        values
          ? { openDrawer: true, drawerType: 'update', updateBattleFormValues: values }
          : { openDrawer: true, drawerType: 'create' }
      );
    });
    await screen.findByRole('button', { name: values ? 'Update Battle' : 'Create Battle' });
  };

  const submit = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

  it('creates a battle without a link only when switched on', async () => {
    await openFromPage();
    expect(noVideoSwitch()).not.toBeChecked();
    fireEvent.change(document.querySelector('input#name')!, { target: { value: 'A vs B' } });
    fireEvent.click(screen.getByTestId('event-select'));

    submit('Create Battle');
    expect(
      await screen.findByText('At least one Youtube Video URL is required')
    ).toBeInTheDocument();
    expect(saveBattle).not.toHaveBeenCalled();

    fireEvent.click(noVideoSwitch());
    await waitFor(() => expect(linkField()).not.toBeInTheDocument());
    submit('Create Battle');
    await waitFor(() => expect(saveBattle).toHaveBeenCalledTimes(1));
    expect(saveBattle.mock.calls[0][0].input).toMatchObject({
      youtubeVideoUrls: [],
      noVideoYet: true,
    });
  });

  it('removes the link of an existing battle and keeps its winners', async () => {
    await openFromPage(battle);
    fireEvent.click(noVideoSwitch());
    submit('Update Battle');
    await waitFor(() => expect(saveBattle).toHaveBeenCalledTimes(1));
    const [variables] = saveBattle.mock.calls[0];
    expect(variables.input).toEqual({ youtubeVideoUrls: [], noVideoYet: true });
    expect(variables.winnerIds).toEqual(['emc_1']);
  });

  it('brings the link back when switched off again', async () => {
    await openFromPage(battle);
    fireEvent.click(noVideoSwitch());
    await waitFor(() => expect(linkField()).not.toBeInTheDocument());
    fireEvent.click(noVideoSwitch());
    expect(await screen.findByAltText(battle.youtubeVideoUrls[0])).toBeInTheDocument();
  });

  it('is on for a battle without a video, which can be edited as it is', async () => {
    await openFromPage({ ...battle, youtubeVideoUrls: [] });
    expect(noVideoSwitch()).toBeChecked();
    fireEvent.click(document.querySelector('input#isMainEvent')!);
    submit('Update Battle');
    await waitFor(() => expect(saveBattle).toHaveBeenCalledTimes(1));
    expect(saveBattle.mock.calls[0][0].input).toEqual({ isMainEvent: true });
  });

  it('asks for the link when switched off', async () => {
    await openFromPage({ ...battle, youtubeVideoUrls: [] });
    fireEvent.click(noVideoSwitch());
    submit('Update Battle');
    expect(
      await screen.findByText('At least one Youtube Video URL is required')
    ).toBeInTheDocument();
    expect(saveBattle).not.toHaveBeenCalled();
  });
});

describe('BattleFormDrawer create from an upload', () => {
  const nameField = () => screen.getByRole('textbox', { name: /Battle Name/ });

  it('starts with the given name and video, and a later plain create starts empty', async () => {
    render(<BattleFormDrawer />);
    act(() =>
      useBattle.getState().openCreate({
        name: 'Zaito vs K-Ram',
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=X767Yydwv7M'],
      })
    );
    await screen.findByRole('button', { name: 'Create Battle' });
    expect(nameField()).toHaveValue('Zaito vs K-Ram');
    expect(screen.getByAltText('https://www.youtube.com/watch?v=X767Yydwv7M')).toBeInTheDocument();

    act(() => useBattle.getState().resetBattleStore());
    act(() => useBattle.setState({ openDrawer: true, drawerType: 'create' }));
    await waitFor(() => expect(nameField()).toHaveValue(''));
    expect(screen.queryByAltText(/X767Yydwv7M/)).not.toBeInTheDocument();
  });
});
