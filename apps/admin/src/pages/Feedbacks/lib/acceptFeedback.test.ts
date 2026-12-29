import type { Feedback } from '@/api/feedbacks';
import { acceptFeedback, acceptSummary, feedbackKind } from './acceptFeedback';

const mocks = vi.hoisted(() => ({
  reviewLines: vi.fn(),
  updateStatus: vi.fn(),
  updateBattleFlags: vi.fn(),
  fetchEmcee: vi.fn(),
  saveEmcee: vi.fn(),
  saveEvent: vi.fn(),
  saveLeague: vi.fn(),
  saveLocation: vi.fn(),
  applyPicture: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/api/feedbacks', () => ({
  showFeedbackStatus: vi.fn(),
  reviewLineCorrections: mocks.reviewLines,
  updateFeedbackStatus: mocks.updateStatus,
}));
vi.mock('@/api/battles', () => ({
  battleKeys: { all: ['battles'] },
  updateBattleFlags: mocks.updateBattleFlags,
}));
vi.mock('@/api/emcees', () => ({
  emceeKeys: { all: ['emcees'] },
  fetchEmcee: mocks.fetchEmcee,
  saveEmcee: mocks.saveEmcee,
}));
vi.mock('@/api/events', () => ({
  eventKeys: { all: ['events'] },
  saveEvent: mocks.saveEvent,
}));
vi.mock('@/api/leagues', () => ({
  leagueKeys: { all: ['leagues'] },
  saveLeague: mocks.saveLeague,
}));
vi.mock('@/api/locations', () => ({
  locationKeys: { all: ['locations'] },
  saveLocation: mocks.saveLocation,
}));
vi.mock('@/api/suggestedPictures', () => ({ applySuggestedPicture: mocks.applyPicture }));

const feedback = (overrides: Partial<Feedback>): Feedback => ({
  id: 'fdb_1',
  items: [],
  page: 'verse',
  pageId: 'btl_1',
  slug: 'harlem-vs-katana',
  content: JSON.stringify({ lineId: 3, lineUid: 'u3', original: 'old', suggested: 'new' }),
  field: null,
  status: 'pending',
  ipAddress: '',
  createdBy: null,
  createdAt: '2026-12-25T00:00:00Z',
  updatedAt: '2026-12-25T00:00:00Z',
  ...overrides,
});

const line = (id: string, suggested: string) => ({
  id,
  content: JSON.stringify({ lineId: 3, lineUid: 'u3', original: 'old', suggested }),
});

const approved = { id: 'fdb_1', status: 'approved' };

describe('acceptFeedback', () => {
  beforeEach(() => vi.resetAllMocks());

  it('applies every line correction of the row in one step', async () => {
    await acceptFeedback(feedback({ items: [line('fdb_1', 'new'), line('fdb_2', 'newer')] }));
    expect(mocks.reviewLines).toHaveBeenCalledTimes(1);
    expect(mocks.reviewLines).toHaveBeenCalledWith({
      battleId: 'btl_1',
      decisions: [
        { id: 'fdb_1', decision: 'approve', suggested: 'new' },
        { id: 'fdb_2', decision: 'approve', suggested: 'newer' },
      ],
    });
    expect(mocks.updateStatus).not.toHaveBeenCalled();
  });

  it('refuses verse feedback that is not a line correction', async () => {
    await expect(
      acceptFeedback(feedback({ items: [line('fdb_1', 'new'), { id: 'fdb_2', content: 'hello' }] }))
    ).rejects.toThrow('not a line correction');
    expect(mocks.reviewLines).not.toHaveBeenCalled();
  });

  it.each([
    ['battle', 'matchup'],
    ['battle', 'facts'],
    ['event', 'facts'],
    ['tournament', 'facts'],
    ['location', 'facts'],
    ['league', 'facts'],
    ['emcee', 'facts'],
  ] as const)('only marks a %s %s correction approved', async (page, field) => {
    await acceptFeedback(feedback({ page, field, content: 'note' }));
    expect(mocks.updateStatus).toHaveBeenCalledWith(approved);
    expect(mocks.updateBattleFlags).not.toHaveBeenCalled();
    expect(mocks.saveEvent).not.toHaveBeenCalled();
    expect(mocks.saveLocation).not.toHaveBeenCalled();
    expect(mocks.saveEmcee).not.toHaveBeenCalled();
  });

  it('sets only the date from an event date correction, then approves', async () => {
    const date = feedback({
      page: 'event',
      pageId: 'evt_1',
      field: 'facts',
      content: 'Date: June 26, 2022',
    });
    expect(acceptSummary(date)).toContain("The event's date becomes Jun 26, 2022");
    mocks.saveEvent.mockRejectedValueOnce(new Error('nope'));
    await expect(acceptFeedback(date)).rejects.toThrow('nope');
    expect(mocks.updateStatus).not.toHaveBeenCalled();

    await acceptFeedback(date);
    expect(mocks.saveEvent).toHaveBeenLastCalledWith({
      id: 'evt_1',
      input: { date: '2022-06-26' },
    });
    expect(mocks.updateStatus).toHaveBeenCalledWith(approved);
  });

  it.each(['event', 'battle'] as const)(
    'sets only the venue of the event from a %s venue correction, then approves',
    async (page) => {
      const correction = {
        ...feedback({ page, field: 'facts', content: 'Venue: Tiu Theater' }),
        venue: {
          event: { id: 'evt_1', name: 'Ahon 11' },
          from: 'Baraks',
          to: { id: 'loc_2', name: 'Tiu Theater' },
        },
      };
      const summary = acceptSummary(correction);
      expect(summary).toContain('The venue of Ahon 11 changes from Baraks to Tiu Theater');
      expect(summary.includes('every battle of that event')).toBe(page === 'battle');
      mocks.saveEvent.mockRejectedValueOnce(new Error('nope'));
      await expect(acceptFeedback(correction)).rejects.toThrow('nope');
      expect(mocks.updateStatus).not.toHaveBeenCalled();

      await acceptFeedback(correction);
      expect(mocks.saveEvent).toHaveBeenLastCalledWith({
        id: 'evt_1',
        input: { locationId: 'loc_2' },
      });
      expect(mocks.updateStatus).toHaveBeenCalledWith(approved);
    }
  );

  it('replaces the field of an emcee suggestion, then approves', async () => {
    await acceptFeedback(
      feedback({ page: 'emcee', pageId: 'emc_1', field: 'longDescription', content: 'New bio' })
    );
    expect(mocks.saveEmcee).toHaveBeenCalledWith({
      id: 'emc_1',
      input: { longDescription: 'New bio' },
    });
    expect(mocks.updateStatus).toHaveBeenCalledWith(approved);
  });

  it('replaces league, venue and battle verse suggestions', async () => {
    await acceptFeedback(
      feedback({ page: 'league', pageId: 'lg_1', field: 'about', content: 'A' })
    );
    expect(mocks.saveLeague).toHaveBeenCalledWith({ id: 'lg_1', input: { about: 'A' } });
    await acceptFeedback(
      feedback({ page: 'location', pageId: 'loc_1', field: 'address', content: 'B' })
    );
    expect(mocks.saveLocation).toHaveBeenCalledWith({ id: 'loc_1', input: { address: 'B' } });
    await acceptFeedback(feedback({ page: 'battle', content: 'Verse' }));
    expect(mocks.updateBattleFlags).toHaveBeenCalledWith('btl_1', { verse: 'Verse' });
    expect(mocks.updateStatus).toHaveBeenCalledTimes(3);
  });

  it('stays pending when the record cannot be saved', async () => {
    mocks.saveEmcee.mockRejectedValueOnce(new Error('nope'));
    await expect(
      acceptFeedback(feedback({ page: 'emcee', field: 'longDescription', content: 'New bio' }))
    ).rejects.toThrow('nope');
    expect(mocks.updateStatus).not.toHaveBeenCalled();
  });

  it('applies an avatar, and points to View when the download is blocked', async () => {
    const emcee = { id: 'emc_1', alias: 'Loonie', image: null };
    mocks.fetchEmcee.mockResolvedValue(emcee);
    const avatar = feedback({ page: 'emcee', pageId: 'emc_1', field: 'image', content: 'a.webp' });
    await acceptFeedback(avatar);
    expect(mocks.applyPicture).toHaveBeenCalledWith({ emcee, content: 'a.webp' });
    expect(mocks.updateStatus).toHaveBeenCalledWith(approved);

    mocks.updateStatus.mockClear();
    mocks.applyPicture.mockRejectedValueOnce(new Error('Could not download that image'));
    await expect(acceptFeedback(avatar)).rejects.toThrow(
      'Could not download that image. Open View to upload a saved copy.'
    );
    expect(mocks.updateStatus).not.toHaveBeenCalled();
  });
});

describe('acceptSummary', () => {
  it('says what changes for each kind', () => {
    expect(feedbackKind(feedback({}))).toBe('line');
    expect(acceptSummary(feedback({}))).toContain('line will read the suggested text');
    expect(acceptSummary(feedback({ items: [line('fdb_1', 'a'), line('fdb_2', 'b')] }))).toContain(
      'These 2 lines'
    );
    expect(acceptSummary(feedback({ page: 'event', field: 'facts' }))).toContain(
      'Nothing on the event changes'
    );
    expect(acceptSummary(feedback({ page: 'emcee', field: 'shortDescription' }))).toContain(
      "replaces the emcee's Short Description"
    );
  });
});
