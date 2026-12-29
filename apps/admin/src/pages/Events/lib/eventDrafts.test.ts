import { describe, expect, it } from 'vitest';
import { parseEventDate } from '@/utils/eventDate';
import { ESTIMATED_DATE_NOTE } from './estimatedDateNote';
import {
  eventDraftIssues,
  parseEventLines,
  repeatedEventNames,
  toSaveEventVariables,
  type EventDraft,
} from './eventDrafts';

const draft = (changes: Partial<EventDraft> = {}): EventDraft => ({
  key: '1',
  name: 'Ahon 15',
  date: '2024-12-14',
  leagueId: null,
  locationId: 'loc_1',
  isEstimate: false,
  imageUrl: '',
  playlistUrl: '',
  ...changes,
});
const sharedLeagueId = 'lea_1';

describe('parseEventLines', () => {
  it.each([
    ['Ahon 15 - Dec 14, 2024', 'Ahon 15', '2024-12-14'],
    ['Ahon 15 December 14, 2024', 'Ahon 15', '2024-12-14'],
    ['Ahon 15 (14 Dec 2024)', 'Ahon 15', '2024-12-14'],
    ['Ahon 15, 14th December 2024', 'Ahon 15', '2024-12-14'],
    ['Ahon 15\t2024-12-14', 'Ahon 15', '2024-12-14'],
    ['Write Off - Way 3 – Sept. 1, 2019', 'Write Off - Way 3', '2019-09-01'],
    ['Dec 14, 2024', '', '2024-12-14'],
    ['Ahon 15', 'Ahon 15', null],
    ['Ahon 15 December 2024', 'Ahon 15 December 2024', null],
    ['Ahon 15 - Feb 30, 2024', 'Ahon 15 - Feb 30, 2024', null],
    ['Ahon 15 - 12/11/2024', 'Ahon 15 - 12/11/2024', null],
  ])('reads %j', (line, name, date) => {
    expect(parseEventLines(line)).toEqual([{ name, date }]);
  });

  it('makes one event per line and skips blank lines', () => {
    expect(parseEventLines('Ahon 1\r\n\n  Ahon 2  \n')).toHaveLength(2);
  });
});

it('does not read a date that is still being typed', () => {
  expect(parseEventDate('Dec 14, 20')).toBeNull();
  expect(parseEventDate('dec 14 2024')).toBe('2024-12-14');
});

describe('event drafts', () => {
  it('follows the shared league until its own is picked', () => {
    expect(eventDraftIssues(draft(), sharedLeagueId)).toEqual({});
    expect(toSaveEventVariables(draft(), sharedLeagueId)).toEqual({
      input: {
        name: 'Ahon 15',
        date: '2024-12-14',
        leagueId: 'lea_1',
        locationId: 'loc_1',
        isComplete: false,
        note: null,
        youtubePlaylistUrl: null,
      },
    });
    expect(toSaveEventVariables(draft({ leagueId: 'lea_2' }), sharedLeagueId)).toMatchObject({
      input: { leagueId: 'lea_2' },
    });
  });

  it('saves the estimate sentence and the picture link', () => {
    expect(
      toSaveEventVariables(
        draft({ isEstimate: true, imageUrl: ' https://a.com/b.jpg ' }),
        sharedLeagueId
      )
    ).toMatchObject({
      input: { note: ESTIMATED_DATE_NOTE },
      image: { imageSource: 'https://a.com/b.jpg', uploaded: null },
    });
  });

  it('names every missing or wrong field', () => {
    const issues = eventDraftIssues(
      draft({ name: ' ', imageUrl: 'poster', playlistUrl: 'https://www.youtube.com/watch?v=abc' }),
      ''
    );
    expect(Object.keys(issues)).toEqual(['name', 'league', 'imageUrl', 'playlistUrl']);
  });

  it('leaves the location, date and picture for later', () => {
    const later = draft({ date: null, locationId: '' });
    expect(eventDraftIssues(later, sharedLeagueId)).toEqual({});
    expect(toSaveEventVariables(later, sharedLeagueId)).toEqual({
      input: {
        name: 'Ahon 15',
        date: null,
        leagueId: 'lea_1',
        locationId: null,
        isComplete: false,
        note: null,
        youtubePlaylistUrl: null,
      },
    });
  });

  it('saves the playlist link', () => {
    const url = 'https://www.youtube.com/playlist?list=PLabc_DEF-1234567';
    expect(toSaveEventVariables(draft({ playlistUrl: ` ${url} ` }), sharedLeagueId)).toMatchObject({
      input: { youtubePlaylistUrl: url },
    });
  });

  it('finds repeated names, ignoring case and blank ones', () => {
    const names = ['Ahon 1', 'ahon 1 ', 'Ahon 2', '', ''];
    const drafts = names.map((name, index) => draft({ name, key: String(index) }));
    expect([...repeatedEventNames(drafts)]).toEqual(['0', '1']);
  });
});
