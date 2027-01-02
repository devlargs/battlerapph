import { useState, type ReactNode } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import type { YoutubePlayback } from '@/hooks/useYoutubePlayer';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { BlocksSyncEditorWorkspace } from '@/pages/Verses/components/BlocksSyncEditorWorkspace';
import type { EditableVerseReference } from '@/pages/Verses/lib/references';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { SaveProblemPlace } from '@/pages/Verses/lib/save-problem';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import { useVerseRanges } from '@/pages/Verses/store/useVerseRanges';
import type { UserRole } from '@/types/database';

const commitHistory = vi.fn();
const onLineEdit = vi.fn();
const onFindMultis = vi.fn();
const onReviewMultis = vi.fn();

vi.mock('@/pages/Verses/context/BattleVersesEditorHistoryContext', () => ({
  useBattleVersesEditorHistory: () => ({
    commitHistory,
    commitDebouncedHistory: vi.fn(),
    undo: vi.fn(),
    redo: vi.fn(),
    canUndo: false,
    canRedo: false,
  }),
}));

const video = vi.hoisted(() => ({
  hasVideo: false,
  seekTo: vi.fn(),
  pause: vi.fn(),
  listeners: new Set<(playback: YoutubePlayback) => void>(),
  subscribeToPlayback: (callback: (playback: YoutubePlayback) => void) => {
    video.listeners.add(callback);
    return () => {
      video.listeners.delete(callback);
    };
  },
}));

vi.mock('@/pages/Verses/context/BattleVersesYoutubeContext', () => ({
  useBattleVersesYoutube: () => video,
}));

vi.mock('@/pages/Verses/components/VerseGroupsSidebar', () => ({
  VerseGroupsSidebar: ({
    verseGroups,
    onSelectGroup,
  }: {
    verseGroups: EditableVerseGroup[];
    onSelectGroup: (group: EditableVerseGroup) => void;
  }) =>
    verseGroups.map((group) => (
      <button key={group.id} type="button" onClick={() => onSelectGroup(group)}>
        {group.label}
      </button>
    )),
}));

vi.mock('@/pages/Verses/components/VerseGroupModal', () => ({
  VerseGroupModal: ({ startLineId, endLineId }: { startLineId: number; endLineId: number }) => (
    <output data-testid="group-range">{`${startLineId}-${endLineId}`}</output>
  ),
}));

vi.mock('@/pages/Verses/components/ReferenceFormFields', () => ({
  ReferenceFormFields: ({
    onChange,
  }: {
    onChange: (patch: Partial<EditableVerseReference>) => void;
  }) =>
    ['Loonie', 'Abra'].map((name) => (
      <button key={name} type="button" onClick={() => onChange({ targetEmceeId: name })}>
        Pick {name}
      </button>
    )),
}));

// jsdom has no layout, so the real virtualizer would render no rows.
vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({
    count,
    getItemKey,
  }: {
    count: number;
    getItemKey: (i: number) => string;
  }) => ({
    getVirtualItems: () =>
      Array.from({ length: count }, (_, index) => ({ index, key: getItemKey(index), start: 0 })),
    getTotalSize: () => count * 44,
    getVirtualItemForOffset: () => undefined,
    getOffsetForIndex: () => undefined,
    measureElement: () => {},
    scrollToIndex: () => {},
  }),
}));

vi.mock('@/lib/supabase', () => ({ supabase: {} }));

vi.mock('@/pages/Verses/hooks/useVerseGroupNameOf', () => ({
  useVerseGroupNameOf: () => () => 'Verse group',
}));

let currentLines: EditableVerseLine[] = [];
let currentTags: EditableLineRhymeTag[] = [];
let currentGroups: EditableVerseGroup[] = [];
let currentReferences: EditableVerseReference[] = [];

function Editor({
  verseGroups: initialGroups = [],
  canMoveToJudging = true,
  speakers = ['Speaker 0', 'Speaker 1', 'Speaker 2'],
  rhymeTags: initialTags = [],
  references: initialReferences = [],
  draftMultiCount,
  showProblemRef,
}: {
  showProblemRef?: { current: (place: SaveProblemPlace) => void };
  draftMultiCount?: number;
  rhymeTags?: EditableLineRhymeTag[];
  references?: EditableVerseReference[];
  speakers?: string[];
  verseGroups?: EditableVerseGroup[];
  canMoveToJudging?: boolean;
}) {
  const [lines, setLines] = useState<EditableVerseLine[]>(
    ['Music', 'Unang bara', 'Sagot'].map((text, id) => ({
      id,
      timestamp: id,
      roundNumber: 1,
      speaker: speakers[id]!,
      text,
    }))
  );
  currentLines = lines;
  const [rhymeTags, setRhymeTags] = useState(initialTags);
  currentTags = rhymeTags;
  const [verseGroups, setVerseGroups] = useState(initialGroups);
  currentGroups = verseGroups;
  const [references, setReferences] = useState(initialReferences);
  currentReferences = references;
  const noop = () => {};
  return (
    <BlocksSyncEditorWorkspace
      battleId="btl_hide"
      youtubeId="qTxu9t8edV8"
      canMoveToJudging={canMoveToJudging}
      lines={lines}
      verseGroups={verseGroups}
      rhymeTags={rhymeTags}
      references={references}
      emceeAliases={[]}
      extraSpeakers={[]}
      removedSpeakers={[]}
      extraRounds={[]}
      removedRounds={[]}
      speakerOptions={[]}
      roundOptions={[{ value: '1000', label: 'Judging' }]}
      workspaceUiRef={{
        current: {
          showTimestamps: true,
          showSpeakers: true,
          showRounds: true,
          selectedLineIds: [],
        },
      }}
      workspaceApplyUiRef={{ current: noop }}
      showProblemRef={showProblemRef}
      onLinesChange={setLines}
      onLineEdit={onLineEdit}
      onVerseGroupsChange={setVerseGroups}
      onRhymeTagsChange={setRhymeTags}
      draftMultiCount={draftMultiCount}
      onFindMultis={onFindMultis}
      onReviewMultis={onReviewMultis}
      onReferencesChange={setReferences}
      onExtraSpeakersChange={noop}
      onRemovedSpeakersChange={noop}
      onExtraRoundsChange={noop}
      onRemovedRoundsChange={noop}
    />
  );
}

const row = (lineId: number) =>
  within(document.querySelector<HTMLElement>(`[data-line-id="${lineId}"]`)!);
const select = (lineId: number) => {
  fireEvent.mouseDown(row(lineId).getByLabelText(`Select line ${lineId}`));
  fireEvent.mouseUp(document);
};

const openTab = (name: RegExp) => fireEvent.click(screen.getByRole('tab', { name }));
const listedLines = () =>
  [...document.querySelectorAll('[data-line-id]')].map((element) =>
    Number(element.getAttribute('data-line-id'))
  );
const hide = (lineId: number) => fireEvent.click(row(lineId).getByLabelText('Hide line'));

describe('lyrics and hidden lyrics tabs', () => {
  it('moves a hidden line to its own tab, keeps its number and moves it back', () => {
    render(<Editor />, { wrapper: MantineProvider });
    expect(screen.getByRole('tab', { name: /^Lyrics/ })).toHaveTextContent('Lyrics3');

    hide(1);
    expect(listedLines()).toEqual([0, 2]);
    expect(screen.getByRole('tab', { name: /^Lyrics/ })).toHaveTextContent('Lyrics2');
    expect(commitHistory).toHaveBeenLastCalledWith('lines.hide');

    openTab(/^Hidden lyrics/);
    expect(listedLines()).toEqual([1]);
    expect(row(1).getByText('02')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add line' })).not.toBeInTheDocument();

    fireEvent.click(row(1).getByLabelText('Show line'));
    expect(screen.getByText(/^No hidden lines/)).toBeInTheDocument();
    expect(commitHistory).toHaveBeenLastCalledWith('lines.show');

    openTab(/^Lyrics/);
    expect(listedLines()).toEqual([0, 1, 2]);
  });

  it('hides and shows a selection in one step and leaves nothing selected', () => {
    render(<Editor />, { wrapper: MantineProvider });
    select(0);
    select(1);
    commitHistory.mockClear();

    fireEvent.click(screen.getByRole('button', { name: 'Hide' }));
    expect(listedLines()).toEqual([2]);
    expect(commitHistory).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Hide' })).not.toBeInTheDocument();

    openTab(/^Hidden lyrics/);
    select(0);
    select(1);
    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect(currentLines.some((line) => line.hidden)).toBe(false);
  });

  it('never selects, deletes or finds a hidden line from Lyrics', () => {
    render(<Editor />, { wrapper: MantineProvider });
    hide(1);
    fireEvent.change(screen.getByPlaceholderText(/^Search lines/), { target: { value: 'Unang' } });
    expect(screen.getByText('0/0')).toBeInTheDocument();

    select(0);
    fireEvent.mouseDown(row(2).getByLabelText('Select line 2'), { shiftKey: true });
    fireEvent.mouseUp(document);
    expect(screen.getByRole('button', { name: 'Create verse group' })).toBeEnabled();
    expect(screen.getByTestId('group-range')).toHaveTextContent('0-2');

    fireEvent.click(screen.getByLabelText('Delete selected lines'));
    expect(currentLines.map((line) => line.text)).toEqual(['Unang bara']);
    expect(screen.getByText(/^Every line is hidden/)).toBeInTheDocument();
  });

  it('clears the selection when switching tabs', () => {
    render(<Editor />, { wrapper: MantineProvider });
    select(0);
    openTab(/^Hidden lyrics/);
    openTab(/^Lyrics/);
    expect(screen.queryByRole('button', { name: 'Hide' })).not.toBeInTheDocument();
  });

  it('inserts next to the current line, hidden when that line is', () => {
    render(<Editor />, { wrapper: MantineProvider });
    hide(1);
    fireEvent.keyDown(row(2).getByDisplayValue('Sagot'), { key: 'Enter', ctrlKey: true });
    expect(currentLines.map((line) => line.text)).toEqual(['Music', 'Unang bara', 'Sagot', '']);
    expect(currentLines[3]!.hidden).toBeFalsy();

    openTab(/^Hidden lyrics/);
    fireEvent.keyDown(row(1).getByDisplayValue('Unang bara'), { key: 'Enter', ctrlKey: true });
    expect(listedLines()).toEqual([1, 2]);
    expect(currentLines.map((line) => line.text)).toEqual(['Music', 'Unang bara', '', 'Sagot', '']);
  });

  it('opens Hidden lyrics for a verse group whose lines are all hidden', () => {
    const group = {
      id: 'g1',
      label: 'Crowd',
      speaker: 'Speaker 0',
      roundNumber: 1,
      startLineId: 0,
      endLineId: 1,
      explanation: '',
      techniques: [],
    } as EditableVerseGroup;
    render(<Editor verseGroups={[group]} />, { wrapper: MantineProvider });
    hide(0);
    fireEvent.click(screen.getByRole('button', { name: 'Crowd' }));
    expect(listedLines()).toEqual([1, 2]);
    expect(row(1).getByLabelText('Select line 1')).toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: 'Hide' }));
    fireEvent.click(screen.getByRole('button', { name: 'Crowd' }));
    expect(listedLines()).toEqual([0, 1]);
    expect(row(0).getByLabelText('Select line 0')).toBeChecked();
    expect(row(1).getByLabelText('Select line 1')).toBeChecked();
  });
});

describe('collapse all', () => {
  it('collapses every run, then expands them, without an undo step', () => {
    render(<Editor speakers={['Loonie', 'Loonie', 'Mhot']} />, { wrapper: MantineProvider });
    commitHistory.mockClear();

    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(listedLines()).toEqual([0, 2]);

    fireEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(listedLines()).toEqual([0, 1, 2]);
    expect(screen.getByRole('button', { name: 'Collapse all' })).toBeEnabled();
    expect(commitHistory).not.toHaveBeenCalled();
  });

  it('is disabled when no speaker has two lines in a row', () => {
    render(<Editor />, { wrapper: MantineProvider });
    expect(screen.getByRole('button', { name: 'Collapse all' })).toBeDisabled();
  });
});

describe('generate verse range', () => {
  const signIn = (role: UserRole) =>
    useLoginStore.setState({
      status: 'signed-in',
      currentUser: { id: 'user_1', name: 'Tester', email: 'tester@example.com', role },
    });
  const button = () => screen.queryByRole('button', { name: 'Generate verse range' });

  afterEach(() => {
    vi.unstubAllEnvs();
    useLoginStore.setState({ status: 'signed-out', currentUser: null });
  });

  it('is offered to superadmins in the local console only', () => {
    signIn('admin');
    const { unmount } = render(<Editor />, { wrapper: MantineProvider });
    expect(button()).not.toBeInTheDocument();
    unmount();

    signIn('superadmin');
    const local = render(<Editor />, { wrapper: MantineProvider });
    expect(button()).toBeInTheDocument();
    local.unmount();

    vi.stubEnv('DEV', false);
    render(<Editor />, { wrapper: MantineProvider });
    expect(button()).not.toBeInTheDocument();
  });

  it('replaces the lines in the range, with what was attached to them, as one edit', async () => {
    signIn('superadmin');
    const group = (id: string, startLineId: number, endLineId: number) =>
      ({ id, label: id, startLineId, endLineId }) as EditableVerseGroup;
    const tag = (id: string, lineId: number) =>
      ({ id, lineId, syllables: [] }) as unknown as EditableLineRhymeTag;
    render(
      <Editor
        verseGroups={[group('partly', 0, 1), group('inside', 1, 1), group('around', 0, 2)]}
        rhymeTags={[tag('replaced', 1), tag('kept', 2)]}
      />,
      { wrapper: MantineProvider }
    );
    commitHistory.mockClear();
    const line = { uid: 'vln_new', roundNumber: null, speaker: 'Unassigned' };
    await act(async () => {
      useVerseRanges.setState({
        jobs: {
          btl_hide: {
            status: 'done',
            range: { start: 1, end: 2 },
            verses: [
              { ...line, id: 1, timestamp: 1.5, text: 'Gitna' },
              { ...line, id: 2, timestamp: 1.8, text: 'Dulo' },
            ],
            gaps: [],
          },
        },
      });
      await new Promise((resolve) => {
        setTimeout(resolve, 20);
      });
    });

    expect(currentLines.map(({ id, text }) => [id, text])).toEqual([
      [0, 'Music'],
      [1, 'Gitna'],
      [2, 'Dulo'],
      [3, 'Sagot'],
    ]);
    expect(currentGroups.map((item) => [item.id, item.startLineId, item.endLineId])).toEqual([
      ['partly', 0, 0],
      ['around', 0, 3],
    ]);
    expect(currentTags.map(({ id, lineId }) => [id, lineId])).toEqual([['kept', 3]]);
    expect(commitHistory.mock.calls).toEqual([['lines.range']]);
  });
});

describe('move to judging', () => {
  const button = () => screen.queryByRole('button', { name: 'Move to judging' });

  it('gives each selection its own judge, in one step', () => {
    render(<Editor />, { wrapper: MantineProvider });
    select(0);
    select(1);
    commitHistory.mockClear();
    fireEvent.click(button()!);
    expect(commitHistory.mock.calls).toEqual([['bulk.judging']]);
    expect(button()).not.toBeInTheDocument();

    select(2);
    fireEvent.click(button()!);
    expect(currentLines.map(({ speaker, roundNumber }) => [speaker, roundNumber])).toEqual([
      ['Judge 1', 1000],
      ['Judge 1', 1000],
      ['Speaker 2', 1000],
    ]);
  });

  it('says so once the round of the selection is set to Judging', () => {
    render(<Editor />, { wrapper: MantineProvider });
    const bar = () => within(screen.getByRole('button', { name: 'Deselect all' }).parentElement!);
    select(1);
    expect(bar().queryByText('Moved to judging')).not.toBeInTheDocument();
    expect(row(1).queryByLabelText('Moved to judging')).not.toBeInTheDocument();

    const setRound = bar().getByPlaceholderText('Set round');
    fireEvent.click(setRound);
    const options = document.getElementById(setRound.getAttribute('aria-controls')!)!;
    fireEvent.click(within(options).getByRole('option', { name: 'Judging', hidden: true }));
    expect(bar().getByText('Moved to judging')).toBeInTheDocument();
    expect(button()).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Make one judge' })).not.toBeInTheDocument();
    expect(row(1).getByLabelText('Moved to judging')).toBeInTheDocument();
    expect(row(2).queryByLabelText('Moved to judging')).not.toBeInTheDocument();

    select(2);
    expect(button()).toBeInTheDocument();
  });

  it('marks a collapsed judge and groups part of a judge under a new one', () => {
    render(<Editor speakers={['Host', 'Unassigned', 'Unassigned']} />, {
      wrapper: MantineProvider,
    });
    select(1);
    select(2);
    fireEvent.click(button()!);
    fireEvent.click(row(1).getByRole('button', { name: /collapse/i }));
    expect(row(1).getByText('Moved to judging')).toBeInTheDocument();

    fireEvent.click(row(1).getByRole('button', { name: /expand/i }));
    select(2);
    fireEvent.click(screen.getByRole('button', { name: 'Make one judge' }));
    expect(currentLines.map(({ speaker }) => speaker)).toEqual(['Host', 'Judge 1', 'Judge 2']);
  });

  it('is not offered for promo battles or in Hidden lyrics', () => {
    const { unmount } = render(<Editor canMoveToJudging={false} />, { wrapper: MantineProvider });
    select(0);
    expect(button()).not.toBeInTheDocument();
    unmount();

    render(<Editor />, { wrapper: MantineProvider });
    hide(1);
    openTab(/^Hidden lyrics/);
    select(1);
    expect(screen.getByRole('button', { name: 'Show' })).toBeInTheDocument();
    expect(button()).not.toBeInTheDocument();
  });
});

describe('selected-lines bar', () => {
  it('sits after the list, with a hint until a line is selected', () => {
    render(<Editor />, { wrapper: MantineProvider });
    const hint = screen.getByText(/^Select lines to/);
    const strip = hint.parentElement!;
    const list = screen.getByRole('tabpanel');
    expect(list.nextElementSibling).toBe(strip);
    expect(within(strip).queryByRole('button')).not.toBeInTheDocument();

    select(2);
    expect(hint).not.toBeInTheDocument();
    expect(list.nextElementSibling).toBe(strip);
    expect(within(strip).getByRole('button', { name: 'Hide' })).toBeInTheDocument();
  });

  it('deselects every line at once and leaves the lines alone', () => {
    render(<Editor />, { wrapper: MantineProvider });
    expect(screen.queryByRole('button', { name: 'Deselect all' })).not.toBeInTheDocument();
    select(1);
    select(2);
    expect(screen.getAllByRole('checkbox', { name: /^Select line/, checked: true })).toHaveLength(
      2
    );
    const linesBefore = currentLines;

    fireEvent.click(screen.getByRole('button', { name: 'Deselect all' }));
    for (const checkbox of screen.getAllByRole('checkbox', { name: /^Select line/ })) {
      expect(checkbox).not.toBeChecked();
    }
    expect(screen.getByText(/^Select lines to/)).toBeInTheDocument();
    expect(currentLines).toBe(linesBefore);
  });
});

describe('line play button', () => {
  const report = (time: number, isPlaying: boolean) =>
    act(() => video.listeners.forEach((listener) => listener({ time, isPlaying, started: false })));

  beforeEach(() => {
    video.hasVideo = true;
  });
  afterEach(() => {
    video.hasVideo = false;
  });

  it('pauses the line being said and plays it again from its time', () => {
    render(<Editor />, { wrapper: MantineProvider });
    fireEvent.click(row(1).getByLabelText('Play video at 0:01'));
    expect(video.seekTo).toHaveBeenCalledWith(1);

    report(1.4, true);
    fireEvent.click(row(1).getByLabelText('Pause video'));
    expect(video.pause).toHaveBeenCalledTimes(1);

    report(1.4, false);
    video.seekTo.mockClear();
    fireEvent.click(row(1).getByLabelText('Play video at 0:01'));
    expect(video.seekTo).toHaveBeenCalledWith(1);

    report(2, true);
    expect(row(1).getByLabelText('Play video at 0:01')).toBeInTheDocument();
    expect(row(2).getByLabelText('Pause video')).toBeInTheDocument();
  });

  it('plays from the new time when a paused line is given one', () => {
    render(<Editor />, { wrapper: MantineProvider });
    report(1.4, true);
    report(1.4, false);
    fireEvent.change(row(1).getByDisplayValue('0:01'), { target: { value: '0:09' } });
    fireEvent.click(row(1).getByLabelText('Play video at 0:09'));
    expect(video.seekTo).toHaveBeenLastCalledWith(9);
  });
});

describe('speaker colour line', () => {
  const speakerLines = () =>
    [...document.querySelectorAll<HTMLElement>('[data-speaker-color]')].map(({ dataset }) => ({
      color: dataset.speakerColor,
      start: 'runStart' in dataset,
      end: 'runEnd' in dataset,
    }));

  it('joins the lines of one speaker, breaks at the next and keeps the arrow', () => {
    render(<Editor speakers={['Poison13', 'Poison13', 'Keelan']} />, { wrapper: MantineProvider });
    expect(speakerLines()).toEqual([
      { color: 'teal', start: true, end: false },
      { color: 'teal', start: false, end: true },
      { color: 'orange', start: true, end: true },
    ]);

    fireEvent.click(screen.getByLabelText('Collapse 2 lines by Poison13'));
    expect(speakerLines()).toEqual([
      { color: 'teal', start: true, end: true },
      { color: 'orange', start: true, end: true },
    ]);
  });

  it('leaves a line without a speaker unmarked', () => {
    render(<Editor speakers={['Poison13', '', 'Poison13']} />, { wrapper: MantineProvider });
    expect(speakerLines()).toEqual([
      { color: 'teal', start: true, end: true },
      { color: 'teal', start: true, end: true },
    ]);
  });
});

describe('rhymes on the line', () => {
  it('marks only the tagged syllables of the tagged line, in their colours', () => {
    const rhymeTags: EditableLineRhymeTag[] = [
      {
        id: 'tag',
        lineId: 1,
        syllables: [
          { word: 'ba', color: 'blue', start: 6, end: 8 },
          { word: 'ra', color: 'green', start: 8, end: 10 },
        ],
      },
    ];
    render(<Editor rhymeTags={rhymeTags} />, { wrapper: MantineProvider });

    const marks = [...document.querySelectorAll('[data-rhyme-color]')];
    expect(marks.map((mark) => [mark.textContent, mark.getAttribute('data-rhyme-color')])).toEqual([
      ['ba', 'blue'],
      ['ra', 'green'],
    ]);
    expect(marks.every((mark) => mark.closest('[data-line-id="1"]'))).toBe(true);

    fireEvent.change(row(1).getByPlaceholderText('Type lyrics...'), {
      target: { value: 'Unang bata' },
    });
    expect(document.querySelectorAll('[data-rhyme-color]')).toHaveLength(1);
  });
});

// Opens popovers at once, without their transition.
function InstantMantine({ children }: { children: ReactNode }) {
  return <MantineProvider env="test">{children}</MantineProvider>;
}

describe('highlight multis', () => {
  const highlight = (text: string, part: string) => {
    const field = screen.getByDisplayValue<HTMLTextAreaElement>(text);
    const start = text.indexOf(part);
    field.setSelectionRange(start, start + part.length);
    fireEvent.mouseUp(field);
  };
  const saveMulti = () =>
    fireEvent.submit(screen.getByRole('textbox', { name: 'Syllables' }).closest('form')!);
  const getColors = () => currentTags.at(-1)!.syllables.map((syllable) => syllable.color);

  beforeEach(() => commitHistory.mockClear());

  it('colours a highlighted multi by its sound, like the one it rhymes with', () => {
    render(<Editor />, { wrapper: InstantMantine });
    fireEvent.click(screen.getByRole('switch', { name: 'Highlight multis' }));

    highlight('Unang bara', 'Unang bara');
    expect(screen.getByRole('textbox', { name: 'Syllables' })).toHaveValue('U-nang-ba-ra');
    expect(screen.getByRole('textbox', { name: 'Syllables' })).toHaveFocus();
    expect(screen.getByRole('textbox', { name: /Sounds like/ })).toHaveValue('U-A-A-A');
    saveMulti();
    expect(getColors()).toEqual(['red', 'blue', 'green', 'purple']);
    expect(commitHistory.mock.calls).toEqual([['rhymeTags.update']]);

    highlight('Sagot', 'Sagot');
    expect(screen.getByText(/^New rhyme/)).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: /Sounds like/ }), {
      target: { value: 'a' },
    });
    expect(screen.getByText('2 syllables need 2 sounds; there are 1.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save multi' })).toBeDisabled();

    fireEvent.change(screen.getByRole('textbox', { name: /Sounds like/ }), {
      target: { value: 'aa' },
    });
    expect(
      screen.getByText('Rhymes with “U-nang-ba-ra” on line 2, last 2 syllables.')
    ).toBeInTheDocument();
    saveMulti();
    expect(getColors()).toEqual(['green', 'purple']);
    expect(currentTags.at(-1)).toMatchObject({
      lineId: 2,
      syllables: [
        { word: 'Sa', sound: 'A', start: 0, end: 2 },
        { word: 'got', sound: 'A', start: 2, end: 5 },
      ],
    });
  });

  it('takes a syllable that runs from one word into the next', () => {
    render(<Editor />, { wrapper: InstantMantine });
    fireEvent.click(screen.getByRole('switch', { name: 'Highlight multis' }));
    highlight('Unang bara', 'Unang bara');
    fireEvent.change(screen.getByRole('textbox', { name: 'Syllables' }), {
      target: { value: 'u-nangb-a-ra' },
    });
    expect(screen.getByRole('textbox', { name: /Sounds like/ })).toHaveValue('U-A-A-A');
    saveMulti();
    expect(currentTags.at(-1)!.syllables[1]).toMatchObject({ word: 'nang b', start: 1, end: 7 });
    expect(
      [...document.querySelectorAll('[data-rhyme-color]')].map((mark) => mark.textContent)
    ).toContain('nang b');
  });

  it('lets one colour be changed by hand', () => {
    render(<Editor />, { wrapper: InstantMantine });
    fireEvent.click(screen.getByRole('switch', { name: 'Highlight multis' }));
    highlight('Unang bara', 'bara');
    fireEvent.click(screen.getByRole('button', { name: /^ra, sounds like A/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Pink' }));
    saveMulti();
    expect(getColors()).toEqual(['red', 'pink']);
  });

  it('leaves highlighting to references while it is off', () => {
    render(<Editor />, { wrapper: InstantMantine });
    highlight('Unang bara', 'bara');
    expect(screen.queryByRole('textbox', { name: 'Syllables' })).not.toBeInTheDocument();
    expect(screen.getByText(/Add highlight reference for/)).toBeInTheDocument();
  });
});

describe('referencing an emcee', () => {
  const toLoonie = (id: string, lineId: number): EditableVerseReference => ({
    id,
    scope: 'highlight',
    kind: 'highlight-emcee',
    lineId,
    start: 0,
    end: 5,
    targetEmceeId: 'Loonie',
  });
  const highlightSagot = () => {
    const field = screen.getByDisplayValue<HTMLTextAreaElement>('Sagot');
    field.setSelectionRange(0, 5);
    fireEvent.mouseUp(field);
  };
  const pick = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name: `Pick ${name}` }));
  const addButton = () => screen.getByRole('button', { name: 'Add highlight reference' });

  it('refuses an emcee the battle already references, and says where', () => {
    render(<Editor references={[toLoonie('a', 1)]} />, { wrapper: InstantMantine });
    highlightSagot();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    pick('Loonie');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'This emcee was already referenced on line 2.'
    );
    expect(addButton()).toBeDisabled();

    pick('Abra');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(addButton());
    expect(currentReferences.map((reference) => reference.targetEmceeId)).toEqual([
      'Loonie',
      'Abra',
    ]);
  });

  it('lets the only reference be saved, then deleted and added again', () => {
    render(<Editor references={[toLoonie('a', 1)]} />, { wrapper: InstantMantine });
    const open = () => fireEvent.click(screen.getByRole('button', { name: /Emcee reference/ }));
    open();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(currentReferences).toEqual([]);

    highlightSagot();
    pick('Loonie');
    fireEvent.click(addButton());
    expect(currentReferences).toHaveLength(1);
  });

  it('keeps repeats from before, which can be deleted', () => {
    render(<Editor references={[toLoonie('a', 1), toLoonie('b', 2)]} />, {
      wrapper: InstantMantine,
    });
    fireEvent.click(screen.getByRole('button', { name: /^Sagot · Emcee reference/ }));
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(currentReferences.map((reference) => reference.id)).toEqual(['a']);
  });
});

describe('Reporting line edits', () => {
  it('reports an edit in the row, not a deleted line', () => {
    onLineEdit.mockClear();
    render(<Editor />, { wrapper: MantineProvider });

    fireEvent.click(screen.getAllByRole('button', { name: 'Delete line' })[0]);
    expect(onLineEdit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByDisplayValue('Sagot'), { target: { value: 'Sagot!' } });
    expect(onLineEdit).toHaveBeenCalledTimes(1);
    expect(currentLines.map((line) => line.text)).toEqual(['Unang bara', 'Sagot!']);
  });
});

describe('finding multis', () => {
  const find = () => fireEvent.click(screen.getByRole('button', { name: 'Find multis' }));

  it('looks in every line, or in the selected ones', () => {
    onFindMultis.mockClear();
    render(<Editor />, { wrapper: MantineProvider });
    find();
    expect(onFindMultis).toHaveBeenLastCalledWith(null);

    select(0);
    select(2);
    find();
    expect(onFindMultis).toHaveBeenLastCalledWith(new Set([0, 2]));
  });

  it('offers the review only while drafts are waiting', () => {
    const view = render(<Editor />, { wrapper: MantineProvider });
    expect(screen.queryByRole('button', { name: /^Review multis/ })).not.toBeInTheDocument();
    view.rerender(<Editor draftMultiCount={3} />);
    fireEvent.click(screen.getByRole('button', { name: 'Review multis (3)' }));
    expect(onReviewMultis).toHaveBeenCalledTimes(1);
  });
});

describe('unfinished references', () => {
  const unfinished: EditableVerseReference = {
    id: 'a',
    scope: 'line',
    kind: 'line-reference',
    lineId: 1,
  };
  const isMarked = (lineId: number) =>
    document.querySelector(`[data-line-id="${lineId}"]`)!.hasAttribute('data-unfinished');

  it('marks the line and says on the chip what is missing', () => {
    render(<Editor references={[unfinished]} />, { wrapper: InstantMantine });
    expect(isMarked(1)).toBe(true);
    expect(isMarked(0)).toBe(false);
    expect(row(1).getByText(/No target battle or target line/)).toBeInTheDocument();
  });

  it('does not mark a line whose reference is filled in', () => {
    render(<Editor references={[{ ...unfinished, targetBattleId: 'btl', targetLineId: 0 }]} />, {
      wrapper: InstantMantine,
    });
    expect(isMarked(1)).toBe(false);
  });

  it('opens the references of a hidden line in its own tab', () => {
    const showProblemRef = { current: (_place: SaveProblemPlace) => {} };
    render(<Editor references={[unfinished]} showProblemRef={showProblemRef} />, {
      wrapper: InstantMantine,
    });
    hide(1);
    act(() => showProblemRef.current({ lineId: 1, opensReferences: true }));
    expect(listedLines()).toEqual([1]);
    expect(screen.getByRole('dialog')).toHaveTextContent('Line references — line 02');
  });

  it('cannot add a highlight reference before it is filled in', () => {
    render(<Editor />, { wrapper: InstantMantine });
    const field = screen.getByDisplayValue<HTMLTextAreaElement>('Sagot');
    field.setSelectionRange(0, 5);
    fireEvent.mouseUp(field);
    const addButton = screen.getByRole('button', { name: 'Add highlight reference' });
    expect(addButton).toBeDisabled();
    expect(screen.getByText('No emcee yet.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Pick Abra' }));
    expect(addButton).toBeEnabled();
  });
});
