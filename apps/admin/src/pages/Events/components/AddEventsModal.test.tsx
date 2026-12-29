import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Notifications, notifications } from '@mantine/notifications';
import type { CreateEventsVariables } from '@/api/events';
import { fireEvent, render, screen, waitFor, within } from '@/test-utils';
import type { CustomSelectProps } from '@/types/select';
import { useAddEvents } from '../store/useAddEvents';
import { AddEventsModal } from './AddEventsModal';

const createEvents = vi.fn();
const onClose = vi.fn();
vi.mock('@/api/events', () => ({ useCreateEvents: () => ({ mutateAsync: createEvents }) }));

const fakeSelect = vi.hoisted(
  () =>
    (label: string) =>
    ({ name, value, onChange, error }: CustomSelectProps) => (
      <label htmlFor={name}>
        {label}
        <input id={name} value={value} onChange={(e) => onChange(e.target.value)} />
        <span>{error}</span>
      </label>
    )
);
vi.mock('@/components/@lib/select/LeagueSelect/LeagueSelect', () => ({
  LeagueSelect: fakeSelect('League'),
}));
vi.mock('@/components/@lib/select/LocationSelect/LocationSelect', () => ({
  LocationSelect: fakeSelect('Location'),
}));

const type = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } });
const paste = async (text: string) => {
  type(await screen.findByLabelText('Events'), text);
  fireEvent.click(screen.getByRole('button', { name: /to the list/ }));
};
const row = (number: number) => within(screen.getByRole('group', { name: `Event ${number}` }));
const pickLeague = () => type(screen.getAllByLabelText(/^League/)[0], 'lea_1');
const pickLocations = (...ids: string[]) =>
  ids.forEach((id, index) => type(row(index + 1).getByLabelText(/^Location/), id));
const create = () => fireEvent.click(screen.getByRole('button', { name: /^Create/ }));

describe('AddEventsModal', () => {
  beforeEach(() => {
    useAddEvents.setState(useAddEvents.getInitialState(), true);
    onClose.mockReset();
    createEvents
      .mockReset()
      .mockImplementation(async ({ events, onResult }: CreateEventsVariables) =>
        events.forEach((_event, index) => onResult(index))
      );
    notifications.clean();
    render(
      <>
        <Notifications />
        <AddEventsModal opened onClose={onClose} />
      </>
    );
  });

  it('creates every pasted event with the shared league and its own location, then closes empty', async () => {
    await paste('Ahon 1 - Dec 14, 2024\nAhon 2 - 2024-12-15');
    expect(screen.getAllByLabelText(/^Location/)).toHaveLength(2);
    pickLocations('loc_1', 'loc_2');
    // Picked after the events were added, so the rows must follow.
    pickLeague();
    fireEvent.click(row(1).getByRole('switch', { name: 'Date is an estimate' }));
    expect(row(1).getByLabelText(/^Date$/)).toHaveValue('Dec 14, 2024');
    create();

    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 3000 });
    const { events } = createEvents.mock.calls[0][0] as CreateEventsVariables;
    expect(events).toMatchObject([
      {
        input: {
          name: 'Ahon 1',
          date: '2024-12-14',
          leagueId: 'lea_1',
          locationId: 'loc_1',
          isComplete: false,
          note: expect.stringMatching(/estimate/),
        },
      },
      { input: { name: 'Ahon 2', leagueId: 'lea_1', locationId: 'loc_2', note: null } },
    ]);
    expect(useAddEvents.getState().drafts).toEqual([]);
  });

  it('saves nothing while details are missing, and says where', async () => {
    await paste('Ahon 1');
    fireEvent.click(screen.getByRole('button', { name: 'Add a blank event' }));
    create();
    expect(await row(1).findByText('League is required')).toBeInTheDocument();
    expect(row(2).getByText('Name is required')).toBeInTheDocument();
    type(row(1).getByLabelText('Video playlist'), 'https://www.youtube.com/watch?v=abc');
    expect(row(1).getByText('This is not a YouTube playlist link')).toBeInTheDocument();

    type(row(2).getByLabelText(/^Name/), 'AHON 1');
    expect(row(1).getByText('Another event in this list has this name')).toBeInTheDocument();
    expect(createEvents).not.toHaveBeenCalled();
  });

  it('does not use the location of one event for another, and leaves details for later', async () => {
    await paste('Ahon 1 - Dec 14, 2024\nAhon 2');
    pickLeague();
    pickLocations('loc_1');
    type(
      row(2).getByLabelText('Video playlist'),
      'https://www.youtube.com/playlist?list=PL1234567890'
    );
    create();

    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 3000 });
    const { events } = createEvents.mock.calls[0][0] as CreateEventsVariables;
    expect(events).toMatchObject([
      { input: { name: 'Ahon 1', locationId: 'loc_1', youtubePlaylistUrl: null } },
      {
        input: {
          name: 'Ahon 2',
          date: null,
          locationId: null,
          isComplete: false,
          youtubePlaylistUrl: 'https://www.youtube.com/playlist?list=PL1234567890',
        },
      },
    ]);
  });

  it('does not forget text that is not in the list yet', async () => {
    await paste('Ahon 1 - Dec 14, 2024');
    pickLeague();
    pickLocations('loc_1');
    type(screen.getByLabelText('Events'), 'Ahon 2');
    create();
    expect(await screen.findByText(/not in the list yet/)).toBeInTheDocument();
    expect(createEvents).not.toHaveBeenCalled();
  });

  it('keeps only the refused event, with its reason', async () => {
    createEvents.mockImplementation(async ({ onResult }: CreateEventsVariables) => {
      onResult(0, { code: '23505', details: 'Key (name)=(Ahon 1) already exists.' });
      onResult(1);
    });
    await paste('Ahon 1 - Dec 14, 2024\nAhon 2 - Dec 15, 2024');
    pickLeague();
    pickLocations('loc_1', 'loc_2');
    create();

    expect(await screen.findByText('Not saved: "Ahon 1" already exists.')).toBeInTheDocument();
    expect(row(2).getByText('Created')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Create/ })).toBeDisabled();
    await waitFor(() => expect(screen.getAllByRole('group', { name: /^Event/ })).toHaveLength(1), {
      timeout: 3000,
    });
    expect(row(1).getByLabelText(/^Name/)).toHaveValue('Ahon 1');
    expect(onClose).not.toHaveBeenCalled();
  });
});
