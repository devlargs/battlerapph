import dayjs from 'dayjs';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@/test-utils';
import { ESTIMATED_DATE_NOTE } from '../lib/estimatedDateNote';
import { useEvent } from '../store/useEvent';
import { EventFormDrawer } from './EventFormDrawer';

const mocks = vi.hoisted(() => ({ save: vi.fn() }));

vi.mock('@/api/events', () => ({
  EVENT_NOTE_MAX_LENGTH: 500,
  useSaveEvent: () => ({ mutateAsync: mocks.save, isPending: false }),
}));
vi.mock('@/components/ImageSource', () => ({ default: () => null }));
vi.mock('@/components/@lib/select/LeagueSelect/LeagueSelect', () => ({
  LeagueSelect: ({ value, onChange, error, description }: any) => (
    <label>
      League
      <select value={value} onChange={(e) => onChange(e.target.value || null)}>
        <option value="" />
        <option value="fliptop">FlipTop</option>
        <option value="motus">Motus</option>
      </select>
      <span>{description}</span>
      <span>{error}</span>
    </label>
  ),
}));
vi.mock('@/components/@lib/select/LocationSelect/LocationSelect', () => ({
  LocationSelect: ({ onChange, error }: any) => (
    <>
      <button type="button" onClick={() => onChange('loc')}>
        Pick location
      </button>
      <span>{error}</span>
    </>
  ),
}));

const openUpdate = (id: string, date: string, note = '') =>
  act(() => {
    const store = useEvent.getState();
    store.setOpenDrawer(true);
    store.setDrawerType('update');
    store.setUpdateEventFormValues({
      id,
      name: id,
      date,
      league: 'fliptop',
      location: 'loc',
      imageSource: '',
      isComplete: true,
      note,
      youtubePlaylistUrl: '',
    });
  });

const selectedDays = () =>
  [...document.querySelectorAll('table button[data-selected]')].map((day) =>
    day.getAttribute('aria-label')
  );

describe('EventFormDrawer calendar', () => {
  beforeEach(() => {
    useEvent.setState(useEvent.getInitialState(), true);
  });

  it('opens on the month of each event it updates', async () => {
    render(<EventFormDrawer />);
    openUpdate('first', '2011-04-02T04:00:00+00:00');
    expect(await screen.findByText('April 2011')).toBeInTheDocument();
    await waitFor(() => expect(selectedDays()).toEqual(['2 April 2011']));

    act(() => useEvent.getState().resetEventStore());
    openUpdate('second', '2019-08-10T04:00:00+00:00');
    expect(await screen.findByText('August 2019')).toBeInTheDocument();
    await waitFor(() => expect(selectedDays()).toEqual(['10 August 2019']));
  });

  it('opens on the current month for a new event', async () => {
    render(<EventFormDrawer />);
    act(() => useEvent.getState().setOpenDrawer(true));
    expect(await screen.findByText(dayjs().format('MMMM YYYY'))).toBeInTheDocument();
    expect(selectedDays()).toEqual([]);
  });
});

describe('EventFormDrawer note', () => {
  beforeEach(() => {
    useEvent.setState(useEvent.getInitialState(), true);
    mocks.save.mockReset();
  });

  const openNote = async (note: string) => {
    render(<EventFormDrawer />);
    openUpdate('first', '2011-03-01T00:00:00+00:00', note);
    const field = await screen.findByLabelText('Note');
    await waitFor(() => expect(field).toHaveValue(note));
    return field;
  };
  const submit = () => userEvent.click(screen.getByRole('button', { name: 'Update Event' }));
  const savedInput = () => mocks.save.mock.calls[0][0].input;

  it('saves a note typed on an event', async () => {
    await userEvent.type(await openNote(''), 'Exact date unknown.');
    await submit();
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(savedInput().note).toBe('Exact date unknown.');
  });

  it('sends an empty note when it is cleared', async () => {
    await userEvent.clear(await openNote('Exact date unknown.'));
    await submit();
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(savedInput().note).toBe('');
  });

  const estimateSwitch = () => screen.getByRole('switch', { name: /^Date is an estimate/ });

  it('adds the estimated date sentence to an empty note and saves it', async () => {
    const field = await openNote('');
    expect(estimateSwitch()).not.toBeChecked();
    await userEvent.click(estimateSwitch());
    expect(field).toHaveValue(ESTIMATED_DATE_NOTE);
    expect(estimateSwitch()).toBeChecked();
    await submit();
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(savedInput().note).toBe(ESTIMATED_DATE_NOTE);
  });

  it('keeps the rest of the note when the estimate is turned on and off', async () => {
    const field = await openNote('Held in Quezon City.');
    await userEvent.click(estimateSwitch());
    expect(field).toHaveValue(`Held in Quezon City.\n${ESTIMATED_DATE_NOTE}`);
    await userEvent.click(estimateSwitch());
    expect(field).toHaveValue('Held in Quezon City.');
  });

  it('shows the estimate as on for a note that has the sentence, until it is cleared', async () => {
    const field = await openNote(ESTIMATED_DATE_NOTE);
    expect(estimateSwitch()).toBeChecked();
    await userEvent.clear(field);
    expect(estimateSwitch()).not.toBeChecked();
  });

  it('refuses a note of more than 500 characters', async () => {
    const field = await openNote('a'.repeat(500));
    await userEvent.type(field, 'b');
    await submit();
    expect(await screen.findByText('The note can have at most 500 characters')).toBeInTheDocument();
    expect(mocks.save).not.toHaveBeenCalled();
  });
});

describe('EventFormDrawer league', () => {
  beforeEach(() => {
    useEvent.setState(useEvent.getInitialState(), true);
    mocks.save.mockReset();
  });

  const openLeague = async () => {
    render(<EventFormDrawer />);
    openUpdate('first', '2011-03-01T00:00:00+00:00');
    const field = await screen.findByLabelText(/League/);
    await waitFor(() => expect(field).toHaveValue('fliptop'));
    return field;
  };
  const submit = () => userEvent.click(screen.getByRole('button', { name: 'Update Event' }));

  it('saves another league and says the battles move too', async () => {
    const field = await openLeague();
    expect(
      screen.getByText("This event's battles move to the new league too.")
    ).toBeInTheDocument();
    await userEvent.selectOptions(field, 'motus');
    await submit();
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(mocks.save.mock.calls[0][0]).toMatchObject({
      id: 'first',
      input: { leagueId: 'motus' },
    });
  });

  it('does not send the league when it did not change', async () => {
    await openLeague();
    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), ' edited');
    await submit();
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(mocks.save.mock.calls[0][0].input.leagueId).toBeUndefined();
  });

  it('refuses a cleared league', async () => {
    await userEvent.selectOptions(await openLeague(), '');
    await submit();
    expect(await screen.findByText('League is required')).toBeInTheDocument();
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it('creates an event that is not complete without a location or date', async () => {
    render(<EventFormDrawer />);
    act(() => useEvent.getState().setOpenDrawer(true));
    await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Ahon 2');
    await userEvent.selectOptions(screen.getByLabelText(/League/), 'motus');
    await userEvent.click(screen.getByRole('button', { name: 'Create Event' }));
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(mocks.save.mock.calls[0][0].input).toMatchObject({
      name: 'Ahon 2',
      date: null,
      locationId: null,
      isComplete: false,
    });
  });

  it('needs a date for a complete event', async () => {
    render(<EventFormDrawer />);
    act(() => useEvent.getState().setOpenDrawer(true));
    await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Ahon 3');
    await userEvent.selectOptions(screen.getByLabelText(/League/), 'motus');
    await userEvent.click(screen.getByRole('switch', { name: /^Complete/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Create Event' }));
    expect(await screen.findByText('At least one date is required')).toBeInTheDocument();
    expect(screen.getByText('Location is required for a complete event')).toBeInTheDocument();
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it('saves a playlist link and refuses one that is not a playlist', async () => {
    await openLeague();
    const field = screen.getByRole('textbox', { name: 'Video playlist' });
    await userEvent.type(field, 'https://www.youtube.com/watch?v=abc');
    await submit();
    expect(await screen.findByText('This is not a YouTube playlist link')).toBeInTheDocument();
    expect(mocks.save).not.toHaveBeenCalled();

    await userEvent.clear(field);
    await userEvent.type(field, 'https://www.youtube.com/playlist?list=PL1234567890');
    await submit();
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(mocks.save.mock.calls[0][0].input.youtubePlaylistUrl).toBe(
      'https://www.youtube.com/playlist?list=PL1234567890'
    );
  });

  it('creates an event without asking to confirm', async () => {
    render(<EventFormDrawer />);
    act(() => useEvent.getState().setOpenDrawer(true));
    await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Ahon 1');
    await userEvent.selectOptions(screen.getByLabelText(/League/), 'motus');
    await userEvent.click(screen.getByRole('button', { name: 'Pick location' }));
    await userEvent.click(document.querySelector('table button:not([data-outside])')!);
    await userEvent.click(screen.getByRole('button', { name: 'Create Event' }));
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(mocks.save.mock.calls[0][0].input).toMatchObject({ name: 'Ahon 1', leagueId: 'motus' });
  });
});
