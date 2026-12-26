import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EventBattle } from '@/api/battles';
import { fireEvent, render, screen } from '@/test-utils';
import { EventBattlesModal } from './EventBattlesModal';

const setMainEvent = vi.fn();
let battles: EventBattle[] = [];

vi.mock('@/api/battles', () => ({
  useEventBattlesQuery: () => ({ data: battles, error: null, refetch: vi.fn() }),
  useSetMainEvent: () => ({ mutate: setMainEvent, isPending: false, variables: undefined }),
}));

const battle = (values: Partial<EventBattle>): EventBattle => ({
  id: 'btl_1',
  name: 'Loonie vs Abra',
  type: 'ONE_VS_ONE',
  promo: false,
  partNumber: null,
  isMainEvent: false,
  ...values,
});

const open = () =>
  render(<EventBattlesModal opened onClose={vi.fn()} eventId="evt_1" eventName="Ahon 13" />);

describe('EventBattlesModal', () => {
  beforeEach(() => setMainEvent.mockReset());

  it('sets and removes the main event', async () => {
    battles = [
      battle({ id: 'btl_1', name: 'Loonie vs Abra', isMainEvent: true }),
      battle({ id: 'btl_2', name: 'Batas vs Apoc' }),
    ];
    open();
    expect(await screen.findByText('Battles at Ahon 13')).toBeInTheDocument();
    expect(screen.getAllByText('Main event')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Set as main event: Batas vs Apoc' }));
    expect(setMainEvent.mock.calls[0][0]).toEqual({ id: 'btl_2', isMainEvent: true });

    fireEvent.click(screen.getByRole('button', { name: 'Remove: Loonie vs Abra' }));
    expect(setMainEvent.mock.calls[1][0]).toEqual({ id: 'btl_1', isMainEvent: false });
  });

  it('marks a later part and does not offer it as the main event', async () => {
    battles = [battle({ name: 'Dello vs Batas pt. 2', partNumber: 2 })];
    open();
    expect(await screen.findByText('Part 2')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /main event/i })).not.toBeInTheDocument();
  });

  it('says when the event has no battles', async () => {
    battles = [];
    open();
    expect(await screen.findByText(/no battles yet/)).toBeInTheDocument();
  });
});
