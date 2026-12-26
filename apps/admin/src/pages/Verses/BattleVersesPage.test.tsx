import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import type { BattleVerses } from '@/api/battles';
import { BattleVersesPage } from '@/pages/Verses/BattleVersesPage';
import {
  clearBattleVersesEditorCache,
  readBattleVersesEditorCache,
} from '@/pages/Verses/lib/battle-verses-editor-cache';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

const server: { battle: BattleVerses } = { battle: undefined as unknown as BattleVerses };
const saveMock = vi.fn();

vi.mock('@/api/battles', () => ({
  useBattleVersesQuery: () => ({ data: server.battle, isFetchedAfterMount: true }),
  useSaveBattleVerses: () => ({ mutateAsync: saveMock, isPending: false }),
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
  }: {
    lines: EditableVerseLine[];
    onLinesChange: (lines: EditableVerseLine[]) => void;
  }) => (
    <div>
      {lines.map((line) => (
        <p key={line.id}>{line.text}</p>
      ))}
      <button
        type="button"
        onClick={() => onLinesChange(lines.map((line) => ({ ...line, text: `${line.text}!` })))}
      >
        edit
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
  verses: [{ id: 1, uid: 'u1', timestamp: 1, roundNumber: 1, speaker: 'Alpha', text }],
  verseGroups: [],
  rhymeTags: [],
  references: [],
  emcees: [],
  versesRevision: revision,
});

const openEditor = () =>
  render(
    <MantineProvider>
      <MemoryRouter initialEntries={['/admin/battles/btl_1/verses']}>
        <Routes>
          <Route path="/admin/battles/:battleId/verses" element={<BattleVersesPage />} />
        </Routes>
      </MemoryRouter>
    </MantineProvider>
  );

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
