import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { BattleVerses } from '@/api/battles';
import { BattleVersesPage } from '@/pages/Verses/BattleVersesPage';
import { useBattleVersesEditorHistory } from '@/pages/Verses/context/BattleVersesEditorHistoryContext';
import { clearBattleVersesEditorCache } from '@/pages/Verses/lib/battle-verses-editor-cache';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

const server: { battle: BattleVerses } = { battle: undefined as unknown as BattleVerses };
const saveMock = vi.fn();

vi.mock('@/api/battles', () => ({
  useBattleVersesQuery: () => ({ data: server.battle, isFetchedAfterMount: true }),
  useIsSavingBattleVerses: () => false,
  useUpdateBattleFlags: () => ({ mutateAsync: vi.fn() }),
  useSaveBattleVerses: () => ({ mutateAsync: saveMock, isPending: false }),
}));
vi.mock('@/api/multiSounds', () => {
  const entries = { data: [], isError: false };
  return { useEveryMultiSound: () => entries, rememberMultiSounds: vi.fn() };
});
vi.mock('@/pages/Verses/components/YoutubePlayerToggle', () => ({
  YoutubePlayerToggle: () => null,
}));

type WorkspaceProps = {
  lines: EditableVerseLine[];
  rhymeTags: EditableLineRhymeTag[];
  draftMultiCount: number;
  onLinesChange: (lines: EditableVerseLine[]) => void;
  onLineEdit: () => void;
  onFindMultis: (lineIds: ReadonlySet<number> | null) => void;
  onReviewMultis: () => void;
};
// A small stand-in for the large editor: one field per line and the multi buttons.
vi.mock('@/pages/Verses/components/BlocksSyncEditorWorkspace', () => ({
  BlocksSyncEditorWorkspace: (props: WorkspaceProps) => {
    const { undo } = useBattleVersesEditorHistory();
    return (
      <div>
        {props.lines.map((line) => (
          <input
            key={line.uid}
            aria-label={`Text ${line.id + 1}`}
            value={line.text}
            onChange={(event) => {
              const text = event.currentTarget.value;
              props.onLinesChange(
                props.lines.map((item) => (item.id === line.id ? { ...item, text } : item))
              );
              props.onLineEdit();
            }}
          />
        ))}
        <output data-testid="tags">{props.rhymeTags.map((tag) => tag.lineId + 1).join()}</output>
        <output data-testid="drafts">{props.draftMultiCount}</output>
        <button type="button" onClick={() => props.onFindMultis(null)}>
          find all
        </button>
        <button type="button" onClick={() => props.onFindMultis(new Set([0]))}>
          find in line 1
        </button>
        <button type="button" onClick={props.onReviewMultis}>
          review
        </button>
        <button type="button" onClick={undo}>
          undo
        </button>
      </div>
    );
  },
}));

const TAG: BattleVerses['rhymeTags'][number] = {
  id: 't1',
  lineId: 1,
  syllables: [
    { word: 'pa', color: 'red', start: 0, end: 2, sound: 'A' },
    { word: 'kun', color: 'blue', start: 3, end: 6, sound: 'U' },
    { word: 'ti', color: 'green', start: 6, end: 8, sound: 'I' },
    { word: 'an', color: 'pink', start: 8, end: 10, sound: 'A' },
  ],
};

const openEditor = (texts: string[], rhymeTags: BattleVerses['rhymeTags'] = []) => {
  server.battle = {
    id: 'btl_1',
    name: 'Alpha vs Bravo',
    slug: 'alpha-vs-bravo',
    youtubeId: null,
    promo: false,
    verseIsComplete: false,
    verses: texts.map((text, index) => ({
      id: index,
      uid: `u${index + 1}`,
      timestamp: index,
      roundNumber: 1,
      speaker: 'Alpha',
      text,
    })),
    verseGroups: [],
    rhymeTags,
    references: [],
    emcees: [],
    versesRevision: 1,
  };
  return render(
    <MantineProvider env="test">
      <MemoryRouter initialEntries={['/admin/battles/btl_1/verses']}>
        <Routes>
          <Route path="/admin/battles/:battleId/verses" element={<BattleVersesPage />} />
        </Routes>
      </MemoryRouter>
    </MantineProvider>
  );
};

const type = (lineId: number, value: string) =>
  fireEvent.change(screen.getByLabelText(`Text ${lineId}`), { target: { value } });
const press = (name: string | RegExp) =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name })));
const review = () => screen.queryByRole('dialog', { name: 'Draft multis' });
const drafts = () => screen.getByTestId('drafts').textContent;
const tagLines = () => screen.getByTestId('tags').textContent;
const savedTags = (call = -1) =>
  saveMock.mock.calls.at(call)![0].input.rhymeTags as EditableLineRhymeTag[];

/** Numbered from 1, as the editor shows them. */
const savedLines = () => savedTags().map((tag) => tag.lineId + 1);

const KEELAN = 'daw tong Keelan';
const KUNTIAN = 'pa kuntian';

beforeEach(() => {
  clearBattleVersesEditorCache('btl_1');
  saveMock.mockReset().mockImplementation(async ({ input }) => input.expectedRevision + 1);
});

describe('drafts after a save', () => {
  it('saves the lyrics alone, then opens the review after the Save button', async () => {
    openEditor([KEELAN, 'wala']);
    type(2, KUNTIAN);
    await press('Save');
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(savedTags()).toEqual([]);
    expect(within(review()!).getAllByRole('checkbox')).toHaveLength(2);
    expect(tagLines()).toBe('');
  });

  it('only counts the drafts after an automatic save, and never stores them', async () => {
    vi.useFakeTimers();
    try {
      openEditor([KEELAN, 'wala', 'iba']);
      type(2, KUNTIAN);
      await act(async () => vi.advanceTimersByTimeAsync(1000));
      expect(drafts()).toBe('2');
      expect(review()).toBeNull();
      type(3, 'iba na');
      await act(async () => vi.advanceTimersByTimeAsync(1000));
      expect(saveMock).toHaveBeenCalledTimes(2);
      expect(savedTags(0)).toEqual([]);
      expect(savedTags(1)).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('reviews the whole battle, also what was transcribed in an earlier visit', async () => {
    openEditor([KEELAN, KUNTIAN, 'wala', 'iba', 'bago']);
    expect(drafts()).toBe('2');
    expect(review()).toBeNull();

    type(5, 'threat sa loonie');
    type(4, 'best pa huli');
    await press('Save');
    const labels = within(review()!)
      .getAllByRole('checkbox')
      .map((box) => box.getAttribute('aria-label'));
    expect(labels).toEqual([
      'Line 1, daw-tong-Kee-lan',
      'Line 2, pa-kun-ti-an',
      'Line 4, best-pa-hu-li',
      'Line 5, threat-sa-loo-nie',
    ]);
  });

  it('opens nothing after Save when only unchanged lines have drafts', async () => {
    openEditor([KEELAN, KUNTIAN, 'wala', 'iba', 'bago']);
    type(5, 'bago pa');
    await press('Save');
    expect(drafts()).toBe('2');
    expect(review()).toBeNull();

    await press('review');
    expect(within(review()!).getAllByRole('checkbox')).toHaveLength(2);
  });

  it('does not offer again what was decided in this visit', async () => {
    openEditor([KEELAN, KUNTIAN, 'wala', 'iba', 'bago']);
    await press('review');
    await press('Discard all');
    type(5, 'bago pa');
    await press('Save');
    expect(drafts()).toBe('0');
  });
});

describe('reviewing drafts', () => {
  const openReview = async () => {
    openEditor([KEELAN, KUNTIAN]);
    await press('find all');
  };

  it('approves the ticked ones in one save and one undo', async () => {
    await openReview();
    await press('Approve all “rhymes with” (2)');
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(savedLines()).toEqual([1, 2]);
    expect(savedTags()[1].syllables.map(({ word, sound }) => word + sound)).toEqual([
      'paA',
      'kunU',
      'tiI',
      'anA',
    ]);
    expect(review()).toBeNull();
    expect(drafts()).toBe('0');

    await press('undo');
    expect(tagLines()).toBe('');
  });

  it('keeps what is not ticked in the review', async () => {
    await openReview();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Line 1, daw-tong-Kee-lan' }));
    await press('Approve all “rhymes with” (1)');
    expect(savedLines()).toEqual([2]);
    expect(screen.getByRole('checkbox', { name: 'Line 1, daw-tong-Kee-lan' })).not.toBeChecked();
    expect(review()).toHaveTextContent('rhymes with line 2');
    expect(screen.getByRole('button', { name: 'Approve all “rhymes with” (0)' })).toBeDisabled();
  });

  it('keeps a discarded draft away until its line changes', async () => {
    await openReview();
    await press('Discard all');
    type(2, `at ${KUNTIAN}`);
    await press('Save');
    // Its rhyme was discarded, so it is no longer certain.
    expect(screen.getByRole('checkbox', { name: 'Line 2, pa-kun-ti-an' })).not.toBeChecked();
    expect(within(review()!).queryByRole('checkbox', { name: /Line 1/ })).toBeNull();
  });

  it('shows corrected syllables and sounds, and approves them', async () => {
    await openReview();
    await press('Edit line 2, pa-kun-ti-an');
    const field = screen.getByRole('textbox', { name: /Sounds like/ });
    fireEvent.change(field, { target: { value: 'E-O-E-O' } });
    await press('Use this');
    expect(review()).toHaveTextContent('Line 2 · pa-kun-ti-an · E-O-E-O · rhymes with no other');
    expect(review()).not.toHaveTextContent('rhymes with line');
    await press('Approve 2 ticked');
    expect(
      savedTags()[1]
        .syllables.map(({ sound }) => sound)
        .join('')
    ).toBe('EOEO');
  });

  it('colours a correction again after what it now rhymes with', async () => {
    await openReview();
    const colors = () =>
      [...review()!.querySelectorAll('li')].map((item) =>
        [...item.querySelectorAll('mark')].map((mark) => mark.dataset.multiColor)
      );
    const [first, second] = colors();
    expect(second).toEqual(first);
    await press('Edit line 2, pa-kun-ti-an');
    fireEvent.change(screen.getByRole('textbox', { name: /Sounds like/ }), {
      target: { value: 'E-O-E-O' },
    });
    await press('Use this');
    expect(colors()[0]).toEqual(first);
    expect(colors()[1].at(-1)).not.toBe(first.at(-1));
    expect(colors()[1]).not.toEqual(first);
  });

  it('discards all of them', async () => {
    await openReview();
    await press('Discard all');
    expect(drafts()).toBe('0');
    expect(tagLines()).toBe('');
    expect(saveMock).not.toHaveBeenCalled();
    await press('Save');
    expect(review()).toBeNull();
  });

  it('keeps them when the review is closed', async () => {
    await openReview();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Line 1, daw-tong-Kee-lan' }));
    fireEvent.keyDown(review()!, { key: 'Escape' });
    expect(review()).toBeNull();
    expect(drafts()).toBe('2');
    await press('review');
    expect(screen.getByRole('checkbox', { name: 'Line 1, daw-tong-Kee-lan' })).not.toBeChecked();
  });

  it('scrolls to the form, which can open below the end of the list', async () => {
    await openReview();
    const scroll = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
    await press('Edit line 2, pa-kun-ti-an');
    expect(scroll.mock.contexts).toEqual([
      screen.getByRole('textbox', { name: 'Syllables' }).closest('form')!.parentElement,
    ]);

    fireEvent.change(screen.getByRole('textbox', { name: 'Syllables' }), {
      target: { value: 'kun-ti-an' },
    });
    expect(scroll).toHaveBeenCalledTimes(1);
    scroll.mockRestore();
  });

  it('works with the keyboard alone', async () => {
    await openReview();
    const user = userEvent.setup();
    const tabTo = async (element: HTMLElement) => {
      for (let count = 0; count < 30 && document.activeElement !== element; count += 1) {
        await user.tab();
      }
      expect(element).toHaveFocus();
    };
    await tabTo(screen.getByRole('checkbox', { name: 'Line 1, daw-tong-Kee-lan' }));
    await user.keyboard(' ');
    await tabTo(screen.getByRole('button', { name: 'Edit line 2, pa-kun-ti-an' }));
    await user.keyboard('{Enter}');
    expect(screen.getByRole('textbox', { name: 'Syllables' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await tabTo(screen.getByRole('button', { name: 'Approve all “rhymes with” (1)' }));
    await user.keyboard('{Enter}');
    expect(savedLines()).toEqual([2]);
  });

  it('keeps approved multis as unsaved changes when the save is refused', async () => {
    saveMock.mockRejectedValue({ message: 'battle_verses_stale: expected revision 1' });
    await openReview();
    await press('Approve all “rhymes with” (2)');
    expect(tagLines()).toBe('1,2');
    expect(screen.getByText(/changed somewhere else/)).toBeInTheDocument();
  });
});

describe('several drafts on one line', () => {
  const LINE = 'ifliflex mabuti, until best pa huli';
  const rows = () => [...review()!.querySelectorAll('li')].map((row) => row.textContent);

  it('lists each one and says what it rhymes with in the line', async () => {
    openEditor([LINE]);
    await press('find all');
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toMatch(
      /may rhyme with “til-best-pa-hu-li” in this line.*may rhyme with “lif-lex-ma-bu-ti” in this line/
    );
  });

  it('approves one and keeps the rest of the line', async () => {
    openEditor([LINE, 'wala']);
    await press('find all');
    expect(screen.queryByRole('button', { name: /ticked$/ })).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Line 1, lif-lex-ma-bu-ti' }));
    await press('Approve 1 ticked');
    expect(savedTags()).toHaveLength(1);
    expect(rows()).toEqual([expect.stringContaining('til-best-pa-hu-li')]);
  });

  it('unticks a draft that a correction covers', async () => {
    openEditor([LINE]);
    await press('find all');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Line 1, lif-lex-ma-bu-ti' }));
    await press('Edit line 1, til-best-pa-hu-li');
    fireEvent.change(screen.getByRole('textbox', { name: 'Syllables' }), {
      target: { value: 'bu-ti-un-til-best-pa-hu-li' },
    });
    await press('Use this');
    expect(screen.getByRole('checkbox', { name: 'Line 1, lif-lex-ma-bu-ti' })).not.toBeChecked();
    await press('Approve 1 ticked');
    expect(savedTags()[0].syllables).toHaveLength(8);
  });
});

describe('the lines of the review', () => {
  const LINE = 'ifliflex mabuti, until best pa huli';
  const FIRST = 'Line 1, lif-lex-ma-bu-ti';
  const SECOND = 'Line 1, til-best-pa-hu-li';
  const box = (name: string) => screen.getByRole('checkbox', { name });
  const rowCount = () => review()!.querySelectorAll('li').length;

  it('lists a line once with all its multis, each with its own checkbox', async () => {
    openEditor([LINE]);
    await press('find all');
    expect(rowCount()).toBe(1);
    expect(review()!.querySelectorAll('mark')).toHaveLength(10);

    const whole = box('All 2 multis of line 1');
    expect(whole).not.toBeChecked();
    fireEvent.click(whole);
    expect(whole).toBeChecked();
    fireEvent.click(box(SECOND));
    expect(whole).not.toBeChecked();
    expect(review()!.querySelectorAll('mark[data-left-out]')).toHaveLength(5);
    fireEvent.click(whole);
    expect(box(SECOND)).toBeChecked();
    fireEvent.click(whole);
    expect(box(FIRST)).not.toBeChecked();
    expect(box(SECOND)).not.toBeChecked();
  });

  const highlighted = () =>
    [...review()!.querySelectorAll('mark[data-highlighted]')].map((mark) => mark.textContent);

  it('makes the multi pointed at and what it rhymes with stand out', async () => {
    openEditor([KEELAN, KUNTIAN]);
    await press('find all');
    const rhyme = screen.getByRole('button', { name: 'rhymes with line 2' });
    fireEvent.mouseEnter(rhyme);
    expect(highlighted()).toEqual(['daw', 'tong', 'Kee', 'lan', 'pa', 'kun', 'ti', 'an']);
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.mouseLeave(rhyme);
    expect(highlighted()).toEqual([]);
  });

  it('shows the rhyming line when it is not in the list', async () => {
    openEditor([KEELAN, KUNTIAN]);
    await press('find in line 1');
    fireEvent.focus(screen.getByRole('button', { name: 'rhymes with line 2' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent(`Line 2${KUNTIAN}`);
  });
});

describe('ticking all', () => {
  const ticked = () =>
    within(review()!)
      .getAllByRole('checkbox', { name: /^Line/ })
      .map((box) => (box as HTMLInputElement).checked);

  it('ticks and unticks every draft, without saving', async () => {
    openEditor([KEELAN, KUNTIAN, 'wala', 'iba', 'bago', 'threat sa loonie', 'best pa huli']);
    await press('find all');
    expect(ticked()).toEqual([true, true, false, false]);
    expect(review()).toHaveTextContent('2 of 4 ticked');

    await press('Select all');
    expect(ticked()).toEqual([true, true, true, true]);
    expect(screen.getByRole('button', { name: 'Select all' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Approve 4 ticked' })).toBeInTheDocument();

    await press('Deselect all');
    expect(ticked()).toEqual([false, false, false, false]);
    expect(screen.getByRole('button', { name: 'Deselect all' })).toBeDisabled();
    expect(saveMock).not.toHaveBeenCalled();
  });

  it('leaves drafts outside the review alone', async () => {
    openEditor([KEELAN, KUNTIAN]);
    await press('find in line 1');
    await press('Deselect all');
    await press('review');
    expect(ticked()).toEqual([false, true]);
  });
});

describe('approving one multi', () => {
  const PAIR = ['Palupitan na ng bara', 'Kahit paborito ka ng masa', 'tanga di na to kagaya'];
  const names = () =>
    within(review()!)
      .getAllByRole('checkbox', { name: /^Line/ })
      .map((box) => box.getAttribute('aria-label'));
  const saved = () => savedTags().map((tag) => tag.syllables.map(({ word }) => word).join('-'));

  beforeEach(() => void vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => void vi.useRealTimers());
  const waitForSave = () => act(() => vi.advanceTimersByTimeAsync(1100));

  it('saves it with what it rhymes with and keeps the review open', async () => {
    openEditor([KEELAN, KUNTIAN, 'wala', 'iba', 'bago', 'threat sa loonie', 'best pa huli']);
    await press('find all');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Line 6, threat-sa-loo-nie' }));
    const button = screen.getByRole('button', { name: 'Approve line 1, daw-tong-Kee-lan' });
    fireEvent.mouseEnter(button);
    expect(review()!.querySelectorAll('mark[data-highlighted]')).toHaveLength(8);
    fireEvent.click(button);
    expect(names()).toEqual(['Line 6, threat-sa-loo-nie', 'Line 7, best-pa-hu-li']);
    expect(screen.getByRole('checkbox', { name: 'Line 6, threat-sa-loo-nie' })).toBeChecked();
    expect(review()!.querySelector('mark[data-highlighted]')).not.toBeNull();
    expect(saveMock).not.toHaveBeenCalled();

    await waitForSave();
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(savedLines()).toEqual([1, 2]);
    expect(within(review()!).getByRole('status')).toHaveTextContent('All changes saved');
    expect(names()).toHaveLength(2);

    await press('Approve line 7, best-pa-hu-li');
    expect(review()).toBeNull();
    expect(drafts()).toBe('0');
    await press('undo');
    expect(tagLines()).toBe('1,2');
  });

  it('also approves a possible multi, and the others then rhyme with the saved one', async () => {
    openEditor(PAIR);
    await press('find all');
    expect(names()).toHaveLength(6);
    await press('Approve line 1, Pa-lu-pi');
    expect(names()).toEqual([
      'Line 1, na-ng-ba-ra',
      'Line 2, ka-ng-ma-sa',
      'Line 3, nga-di-na-to',
      'Line 3, ka-ga-ya',
    ]);
    expect(
      screen.getByRole('checkbox', { name: 'Line 3, nga-di-na-to' }).closest('div[class*=entry]')
    ).toHaveTextContent('may rhyme with line 2');
    await press('Approve line 3, nga-di-na-to');
    await waitForSave();
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(saved()).toEqual(['Pa-lu-pi', 'Ka-hit-pa-bo-ri', 'nga-di-na-to']);
  });

  it('goes on to the next one with the keyboard', async () => {
    openEditor(PAIR);
    await press('find all');
    // The window first puts the focus on its close button.
    await act(() => vi.advanceTimersByTimeAsync(100));
    expect(document.activeElement).toHaveClass('mantine-Modal-close');
    await press('Approve line 1, Pa-lu-pi');
    expect(screen.getByRole('button', { name: 'Approve line 1, na-ng-ba-ra' })).toHaveFocus();
  });

  it('shows in the review why it was not saved', async () => {
    saveMock.mockRejectedValue({ message: 'battle_verses_stale: expected revision 1' });
    openEditor(PAIR);
    await press('find all');
    await press('Approve line 1, Pa-lu-pi');
    await waitForSave();
    expect(within(review()!).getByRole('status')).toHaveTextContent(/Not saved:.*somewhere else/);
    expect(tagLines()).toBe('1,2');
  });
});

describe('possible multis', () => {
  it('are saved only when the admin ticks them', async () => {
    openEditor(['Palupitan na ng bara', 'Kahit paborito ka ng masa', 'tanga di na to kagaya']);
    await press('find all');
    const box = screen.getByRole('checkbox', { name: 'Line 2, Ka-hit-pa-bo-ri' });
    expect(box).not.toBeChecked();
    expect(box.closest('li')).toHaveTextContent('may rhyme with lines 1 and 3');
    fireEvent.click(box);
    await press('Approve 1 ticked');
    expect(savedTags().map((tag) => tag.syllables.map(({ word }) => word).join('-'))).toEqual([
      'Ka-hit-pa-bo-ri',
    ]);
    expect(savedTags()[0].syllables[0]).not.toHaveProperty('group');
  });
});

describe('Find multis', () => {
  it.each([
    ['Approve all “rhymes with” (1)', 'rhymes with line 1'],
    ['Discard all', 'rhymes with no other multi'],
  ])('reviews only the given lines and keeps the others waiting after %s', async (action, left) => {
    openEditor([KEELAN, KUNTIAN]);
    await press('find in line 1');
    expect(within(review()!).getAllByRole('checkbox')).toHaveLength(1);
    await press(action);
    expect(review()).toBeNull();
    expect(drafts()).toBe('1');

    await press('review');
    expect(within(review()!).getAllByRole('checkbox')).toHaveLength(1);
    expect(review()).toHaveTextContent(`Line 2 · pa-kun-ti-an · A-U-I-A · ${left}`);
  });

  it('says when there is none', async () => {
    const show = vi.spyOn(notifications, 'show').mockReturnValue('');
    openEditor(['wala', KUNTIAN]);
    await press('find all');
    expect(show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'No new multis were found.' })
    );
    expect(review()).toBeNull();
    show.mockRestore();
  });
});

describe('saving after a tagged line changed', () => {
  const saveByItself = async (value: string) => {
    vi.useFakeTimers();
    try {
      openEditor(['wala', KUNTIAN], [TAG]);
      type(2, value);
      await act(async () => vi.advanceTimersByTimeAsync(1000));
    } finally {
      vi.useRealTimers();
    }
  };

  it('moves the multi with its words', async () => {
    await saveByItself(`at ${KUNTIAN}`);
    expect(savedTags()[0].syllables.map(({ start, color }) => [start, color])).toEqual([
      [3, 'red'],
      [6, 'blue'],
      [9, 'green'],
      [11, 'pink'],
    ]);
    expect(tagLines()).toBe('2');
  });

  it('drops the multi when its words are gone', async () => {
    await saveByItself('iba naman');
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(savedTags()).toEqual([]);
    expect(tagLines()).toBe('');
  });
});
