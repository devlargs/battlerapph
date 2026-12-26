import { useState } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { BlocksSyncEditorWorkspace } from '@/pages/Verses/components/BlocksSyncEditorWorkspace';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import { useVerseRanges } from '@/pages/Verses/store/useVerseRanges';
import type { UserRole } from '@/types/database';

const commitHistory = vi.fn();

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

vi.mock('@/pages/Verses/context/BattleVersesYoutubeContext', () => ({
  useBattleVersesYoutube: () => ({
    hasVideo: false,
    seekTo: vi.fn(),
    subscribeToPlayback: () => () => {},
  }),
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
    measureElement: () => {},
    scrollToIndex: () => {},
  }),
}));

vi.mock('@/lib/supabase', () => ({ supabase: {} }));

let currentLines: EditableVerseLine[] = [];

function Editor({ verseGroups = [] }: { verseGroups?: EditableVerseGroup[] }) {
  const [lines, setLines] = useState<EditableVerseLine[]>(
    ['Music', 'Unang bara', 'Sagot'].map((text, id) => ({
      id,
      timestamp: id,
      roundNumber: 1,
      speaker: `Speaker ${id}`,
      text,
    }))
  );
  currentLines = lines;
  const noop = () => {};
  return (
    <BlocksSyncEditorWorkspace
      battleId="btl_hide"
      youtubeId="qTxu9t8edV8"
      lines={lines}
      verseGroups={verseGroups}
      rhymeTags={[]}
      references={[]}
      emceeAliases={[]}
      extraSpeakers={[]}
      removedSpeakers={[]}
      extraRounds={[]}
      removedRounds={[]}
      speakerOptions={[]}
      roundOptions={[]}
      workspaceUiRef={{
        current: {
          showTimestamps: true,
          showSpeakers: true,
          showRounds: true,
          selectedLineIds: [],
        },
      }}
      workspaceApplyUiRef={{ current: noop }}
      onLinesChange={setLines}
      onVerseGroupsChange={noop}
      onRhymeTagsChange={noop}
      onReferencesChange={noop}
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

  it('adds finished lines as one numbered edit', async () => {
    signIn('superadmin');
    render(<Editor />, { wrapper: MantineProvider });
    const line = { uid: 'vln_new', roundNumber: null, speaker: 'Unassigned' };
    await act(async () => {
      useVerseRanges.setState({
        jobs: {
          btl_hide: {
            status: 'done',
            range: { start: 1, end: null },
            verses: [
              { ...line, id: 1, timestamp: 1.5, text: 'Gitna' },
              { ...line, id: 2, timestamp: 9, text: 'Dulo' },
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
      [1, 'Unang bara'],
      [2, 'Gitna'],
      [3, 'Sagot'],
      [4, 'Dulo'],
    ]);
    expect(commitHistory).toHaveBeenLastCalledWith('lines.range');
  });
});

describe('moving the selected-lines bar', () => {
  const handle = () => screen.getByRole('button', { name: 'Move this bar' });
  const bar = () => handle().closest<HTMLElement>('.mantine-Paper-root')!;
  const size = (name: string, value: number) =>
    vi.spyOn(HTMLElement.prototype, name as 'offsetWidth', 'get').mockReturnValue(value);

  // An 800 x 600 editor with a 400 x 50 bar: 184 px free on each side, 518 px above.
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockReturnValue(document.body);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(800);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(600);
    size('offsetWidth', 400);
    size('offsetHeight', 50);
    HTMLElement.prototype.setPointerCapture = vi.fn();
  });
  afterEach(() => vi.restoreAllMocks());

  const drag = (x: number, y: number) => {
    fireEvent(
      handle(),
      new MouseEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 500 })
    );
    fireEvent(
      handle(),
      new MouseEvent('pointermove', { bubbles: true, clientX: 100 + x, clientY: 500 + y })
    );
    fireEvent(handle(), new MouseEvent('pointerup', { bubbles: true }));
  };

  it('follows the handle, stops at the edges and goes back on a double-click', () => {
    render(<Editor />, { wrapper: MantineProvider });
    select(2);
    drag(30, -120);
    expect(bar().style.transform).toBe('translate(calc(-50% + 30px), -120px)');
    expect(row(2).getByLabelText('Select line 2')).toBeChecked();

    fireEvent(handle(), new MouseEvent('pointermove', { bubbles: true, clientX: 0, clientY: 0 }));
    expect(bar().style.transform).toBe('translate(calc(-50% + 30px), -120px)');

    drag(-2000, -2000);
    expect(bar().style.transform).toBe('translate(calc(-50% + -184px), -518px)');

    fireEvent.doubleClick(handle());
    expect(bar().style.transform).toBe('translate(calc(-50% + 0px), 0px)');
  });

  it('moves with the arrow keys and stays there for the next selection', () => {
    render(<Editor />, { wrapper: MantineProvider });
    select(2);
    fireEvent.keyDown(handle(), { key: 'ArrowUp' });
    fireEvent.keyDown(handle(), { key: 'ArrowRight' });
    select(2);
    expect(screen.queryByRole('button', { name: 'Move this bar' })).not.toBeInTheDocument();

    select(0);
    expect(bar().style.transform).toBe('translate(calc(-50% + 16px), -16px)');
    fireEvent.keyDown(handle(), { key: 'Home' });
    expect(bar().style.transform).toBe('translate(calc(-50% + 0px), 0px)');
  });
});
