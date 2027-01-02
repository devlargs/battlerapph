import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import type { BattleVerses } from '@/api/battles';
import { BattleVersesPage } from '@/pages/Verses/BattleVersesPage';
import {
  clearBattleVersesEditorCache,
  readBattleVersesEditorCache,
} from '@/pages/Verses/lib/battle-verses-editor-cache';
import type { EditableVerseReference } from '@/pages/Verses/lib/references';
import type { SaveProblemPlace } from '@/pages/Verses/lib/save-problem';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

const server: { battle: BattleVerses } = { battle: undefined as unknown as BattleVerses };
const saveMock = vi.fn();
const updateFlags = vi.fn();
const queryOptions = vi.fn();
const showProblem = vi.fn();
let isSaving = false;

vi.mock('@mantine/modals', () => ({ modals: { openConfirmModal: vi.fn() } }));

vi.mock('@/api/battles', () => ({
  useBattleVersesQuery: (_id: string, options: unknown) => {
    queryOptions(options);
    return { data: server.battle, isFetchedAfterMount: true };
  },
  useIsSavingBattleVerses: () => isSaving,
  useUpdateBattleFlags: () => ({ mutateAsync: updateFlags }),
  useSaveBattleVerses: () => ({ mutateAsync: saveMock, isPending: false }),
}));

vi.mock('@/api/multiSounds', () => ({
  useEveryMultiSound: () => ({ data: [], isError: false }),
  rememberMultiSounds: vi.fn(),
}));

vi.mock('@/pages/Verses/components/YoutubePlayerToggle', () => ({
  YoutubePlayerToggle: () => null,
}));

// The real workspace is a large editor; this stand-in shows the lines and
// makes one edit, which is all the page's cache and save logic depends on.
vi.mock('@/pages/Verses/components/BlocksSyncEditorWorkspace', () => ({
  BlocksSyncEditorWorkspace: ({
    lines,
    onLinesChange,
    onLineEdit,
    onReferencesChange,
    showProblemRef,
  }: {
    lines: EditableVerseLine[];
    onLinesChange: (lines: EditableVerseLine[]) => void;
    onLineEdit: () => void;
    onReferencesChange: (references: EditableVerseReference[]) => void;
    showProblemRef: { current: (place: SaveProblemPlace) => void };
  }) => (
    <div>
      <button
        type="button"
        onClick={() => {
          showProblemRef.current = showProblem;
          onReferencesChange([
            { id: 'r', scope: 'line', kind: 'line-reference', lineId: lines[0].id },
          ]);
        }}
      >
        add reference
      </button>
      <button type="button" onClick={() => onReferencesChange([])}>
        delete reference
      </button>
      {lines.map((line) => (
        <p key={line.id}>{line.text}</p>
      ))}
      <button
        type="button"
        onClick={() => onLinesChange(lines.map((line) => ({ ...line, text: `${line.text}!` })))}
      >
        edit
      </button>
      <button
        type="button"
        onClick={() => {
          onLinesChange(lines.map((line) => ({ ...line, text: `${line.text}?` })));
          onLineEdit();
        }}
      >
        type
      </button>
      <button
        type="button"
        onClick={() =>
          onLinesChange(
            [{ ...lines[0], id: 0, uid: undefined, text: 'Added' }, ...lines].map((line, id) => ({
              ...line,
              id,
            }))
          )
        }
      >
        insert above
      </button>
      <button
        type="button"
        onClick={() => onLinesChange(lines.map((line) => ({ ...line, text: '' })))}
      >
        empty
      </button>
    </div>
  ),
}));

const battleAt = (revision: number, text: string): BattleVerses => ({
  id: 'btl_1',
  name: 'Alpha vs Bravo',
  slug: 'alpha-vs-bravo',
  youtubeId: null,
  promo: false,
  verseIsComplete: false,
  verses: [{ id: 1, uid: 'u1', timestamp: 1, roundNumber: 1, speaker: 'Alpha', text }],
  verseGroups: [],
  rhymeTags: [],
  references: [],
  emcees: [],
  versesRevision: revision,
});

const editor = () => (
  <MantineProvider>
    <MemoryRouter initialEntries={['/admin/battles/btl_1/verses']}>
      <Routes>
        <Route path="/admin/battles/:battleId/verses" element={<BattleVersesPage />} />
      </Routes>
    </MemoryRouter>
  </MantineProvider>
);
const openEditor = () => render(editor());

describe('BattleVersesPage unsaved edits', () => {
  beforeEach(() => {
    clearBattleVersesEditorCache('btl_1');
    saveMock.mockReset();
  });

  it('keeps nothing when the editor is opened and left without editing', async () => {
    server.battle = battleAt(1, 'Version one');
    const view = openEditor();
    expect(await screen.findByText('Version one')).toBeInTheDocument();
    view.unmount();
    expect(readBattleVersesEditorCache('btl_1')).toBeUndefined();

    server.battle = battleAt(2, 'Version two');
    openEditor();
    expect(await screen.findByText('Version two')).toBeInTheDocument();
  });

  it('restores unsaved edits when nothing was saved in between', async () => {
    server.battle = battleAt(1, 'Version one');
    const view = openEditor();
    fireEvent.click(await screen.findByText('edit'));
    view.unmount();

    openEditor();
    expect(await screen.findByText('Version one!')).toBeInTheDocument();
  });

  it('shows the server version when the verses were saved elsewhere', async () => {
    server.battle = battleAt(1, 'Version one');
    const view = openEditor();
    fireEvent.click(await screen.findByText('edit'));
    view.unmount();

    server.battle = battleAt(2, 'Saved elsewhere');
    openEditor();
    expect(await screen.findByText('Saved elsewhere')).toBeInTheDocument();
    expect(screen.queryByText('Version one!')).not.toBeInTheDocument();
  });

  it('sends the loaded revision, then the one each save returns', async () => {
    server.battle = battleAt(5, 'Version five');
    openEditor();
    saveMock.mockResolvedValueOnce(6).mockResolvedValueOnce(7);

    fireEvent.click(await screen.findByText('edit'));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save' })));
    fireEvent.click(screen.getByText('edit'));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save' })));

    expect(saveMock.mock.calls.map(([args]) => args.input.expectedRevision)).toEqual([5, 6]);
    expect(saveMock.mock.calls[1][0].input.verses[0].text).toBe('Version five!!');
  });

  it('keeps a hidden line hidden through an edit and save', async () => {
    const battle = battleAt(1, 'Music');
    server.battle = { ...battle, verses: [{ ...battle.verses[0], hidden: true }] };
    openEditor();
    expect(await screen.findByText(/1 line · 1 hidden/)).toBeInTheDocument();
    saveMock.mockResolvedValueOnce(2);

    fireEvent.click(screen.getByText('edit'));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save' })));

    expect(saveMock.mock.calls[0][0].input.verses[0]).toMatchObject({
      text: 'Music!',
      hidden: true,
    });
  });

  it('opens the editor for a battle with no lines and can save it empty', async () => {
    server.battle = { ...battleAt(3, ''), verses: [] };
    openEditor();
    expect(await screen.findByText('edit')).toBeInTheDocument();
    saveMock.mockResolvedValueOnce(4);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save' })));

    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(saveMock.mock.calls[0][0].input.verses).toEqual([]);
  });
});

describe('BattleVersesPage marking verses complete', () => {
  beforeEach(() => {
    clearBattleVersesEditorCache('btl_1');
    saveMock.mockReset();
    updateFlags.mockReset();
    vi.mocked(modals.openConfirmModal).mockClear();
  });

  it.each([
    [false, 'Mark verses complete'],
    [true, 'Mark verses incomplete'],
  ])('when complete is %s, "%s" saves only once confirmed', async (verseIsComplete, name) => {
    server.battle = { ...battleAt(1, 'Line'), verseIsComplete };
    openEditor();
    fireEvent.click(await screen.findByText('edit'));
    fireEvent.click(screen.getByRole('button', { name }));
    expect(modals.openConfirmModal).toHaveBeenCalledTimes(1);
    expect(updateFlags).not.toHaveBeenCalled();

    await act(async () => vi.mocked(modals.openConfirmModal).mock.calls[0][0].onConfirm?.());
    expect(updateFlags).toHaveBeenCalledWith({
      id: 'btl_1',
      input: { verseIsComplete: !verseIsComplete },
    });
    expect(saveMock).not.toHaveBeenCalled();
    expect(screen.getByText('Line!')).toBeInTheDocument();
  });

  it('keeps unsaved edits and the revision when the battle is read again', async () => {
    server.battle = battleAt(1, 'Line');
    const view = openEditor();
    fireEvent.click(await screen.findByText('edit'));

    server.battle = { ...battleAt(1, 'Line'), verseIsComplete: true };
    view.rerender(editor());
    expect(screen.getByRole('button', { name: 'Mark verses incomplete' })).toBeInTheDocument();
    saveMock.mockResolvedValueOnce(2);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save' })));

    expect(saveMock.mock.calls[0][0].input).toMatchObject({
      expectedRevision: 1,
      verses: [{ text: 'Line!' }],
    });
  });
});

describe('BattleVersesPage automatic saving', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    clearBattleVersesEditorCache('btl_1');
    saveMock.mockReset();
    isSaving = false;
    server.battle = battleAt(1, 'Line');
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const click = (name: string) => fireEvent.click(screen.getByText(name));
  const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
  const savedTexts = () =>
    saveMock.mock.calls.map(([args]) =>
      args.input.verses.map((line: { text: string }) => line.text)
    );

  it('saves once, a second after the last line edit', async () => {
    saveMock.mockResolvedValue(2);
    openEditor();
    click('type');
    await wait(900);
    click('type');
    await wait(900);
    expect(saveMock).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes');

    await wait(100);
    expect(savedTexts()).toEqual([['Line??']]);
    expect(screen.getByRole('status')).toHaveTextContent('All changes saved');
    expect(readBattleVersesEditorCache('btl_1')).toBeUndefined();
  });

  it('does not save other edits by itself', async () => {
    openEditor();
    click('edit');
    await wait(5000);
    expect(saveMock).not.toHaveBeenCalled();
  });

  it('keeps what is typed during a save and saves it next with the new revision', async () => {
    let finish = (_revision: number) => {};
    saveMock
      .mockReturnValueOnce(new Promise<number>((resolve) => (finish = resolve)))
      .mockResolvedValueOnce(3);
    openEditor();
    click('type');
    await wait(1000);
    click('type');
    await wait(1000);
    expect(saveMock).toHaveBeenCalledTimes(1);

    await act(async () => finish(2));
    await wait(0);
    expect(savedTexts()).toEqual([['Line?'], ['Line??']]);
    expect(saveMock.mock.calls.map(([args]) => args.input.expectedRevision)).toEqual([1, 2]);
    expect(screen.getByText('Line??')).toBeInTheDocument();
  });

  it('saves at once when the editor is left', async () => {
    saveMock.mockResolvedValue(2);
    const view = openEditor();
    click('type');
    view.unmount();
    await wait(0);
    expect(savedTexts()).toEqual([['Line?']]);
    expect(readBattleVersesEditorCache('btl_1')).toBeUndefined();
  });

  it('says why it cannot save and keeps the edits', async () => {
    openEditor();
    click('empty');
    await act(async () => fireEvent.click(screen.getByText('type')));
    click('empty');
    await wait(1000);
    expect(saveMock).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Every line needs a speaker and text');

    saveMock.mockRejectedValueOnce({ message: 'battle_verses_stale: expected revision 1' });
    click('type');
    await wait(1000);
    expect(screen.getByRole('status')).toHaveTextContent('changed somewhere else');
    expect(readBattleVersesEditorCache('btl_1')?.lines[0].text).toBe('?');
  });

  it('names an unfinished reference and goes to it only when asked', async () => {
    showProblem.mockReset();
    openEditor();
    click('add reference');
    click('type');
    await wait(1000);
    expect(saveMock).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Line 1: the “References line” reference has no target battle or target line.'
    );
    expect(showProblem).not.toHaveBeenCalled();

    click('Show me');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save' })));
    expect(showProblem.mock.calls).toEqual([
      [{ lineId: 0, opensReferences: true }],
      [{ lineId: 0, opensReferences: true }],
    ]);

    click('delete reference');
    expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes');
    expect(screen.queryByText('Show me')).not.toBeInTheDocument();
  });

  it('keeps the identity of an added line when another is inserted above it', async () => {
    saveMock.mockResolvedValueOnce(2).mockResolvedValueOnce(3);
    openEditor();
    click('insert above');
    click('type');
    await wait(1000);
    click('insert above');
    click('type');
    await wait(1000);

    const [first, second] = saveMock.mock.calls.map(([args]) =>
      args.input.verses.map((line: { uid?: string }) => line.uid)
    );
    expect(second.slice(1)).toEqual(first);
    expect(new Set(second).size).toBe(3);
    expect(second.every(Boolean)).toBe(true);
  });

  it('waits for a running save before it loads the verses', () => {
    isSaving = true;
    openEditor();
    expect(queryOptions).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: false }));
  });
});
