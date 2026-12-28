import dayjs from 'dayjs';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@/test-utils';
import { useEvent } from '../store/useEvent';
import { EventFormDrawer } from './EventFormDrawer';

const mocks = vi.hoisted(() => ({ save: vi.fn() }));

vi.mock('@/api/events', () => ({
  EVENT_NOTE_MAX_LENGTH: 500,
  useSaveEvent: () => ({ mutateAsync: mocks.save, isPending: false }),
}));
vi.mock('@/components/ImageSource', () => ({ default: () => null }));
vi.mock('@/components/@lib/select/LeagueSelect/LeagueSelect', () => ({
  LeagueSelect: () => null,
}));
vi.mock('@/components/@lib/select/LocationSelect/LocationSelect', () => ({
  LocationSelect: () => null,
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
      location: 'loc',
      imageSource: '',
      isComplete: true,
      note,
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

  it('refuses a note of more than 500 characters', async () => {
    const field = await openNote('a'.repeat(500));
    await userEvent.type(field, 'b');
    await submit();
    expect(await screen.findByText('The note can have at most 500 characters')).toBeInTheDocument();
    expect(mocks.save).not.toHaveBeenCalled();
  });
});
