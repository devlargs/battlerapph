import { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { BlocksSyncEditorWorkspace } from '@/pages/Verses/components/BlocksSyncEditorWorkspace';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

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
  VerseGroupsSidebar: () => null,
}));

vi.mock('@/pages/Verses/components/VerseGroupModal', () => ({
  VerseGroupModal: () => null,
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

function Editor() {
  const [lines, setLines] = useState<EditableVerseLine[]>(
    ['Music', 'Unang bara', 'Sagot'].map((text, id) => ({
      id,
      timestamp: id,
      roundNumber: 1,
      speaker: `Speaker ${id}`,
      text,
    }))
  );
  const noop = () => {};
  return (
    <BlocksSyncEditorWorkspace
      battleId="btl_hide"
      lines={lines}
      verseGroups={[]}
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

describe('hiding lines', () => {
  it('hides one line from its row, keeps it in the list and shows it again', () => {
    render(<Editor />, { wrapper: MantineProvider });

    fireEvent.click(row(0).getByLabelText('Hide line'));
    expect(row(0).getByText('Hidden')).toBeInTheDocument();
    expect(row(0).getByDisplayValue('Music')).toBeInTheDocument();
    expect(row(1).queryByText('Hidden')).not.toBeInTheDocument();
    expect(commitHistory).toHaveBeenLastCalledWith('lines.hide');

    fireEvent.click(row(0).getByLabelText('Show line'));
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
    expect(commitHistory).toHaveBeenLastCalledWith('lines.show');
  });

  it('hides a mixed selection in one step, then offers to show it', () => {
    render(<Editor />, { wrapper: MantineProvider });
    fireEvent.click(row(0).getByLabelText('Hide line'));
    select(0);
    select(1);
    commitHistory.mockClear();

    fireEvent.click(screen.getByRole('button', { name: 'Hide' }));
    expect(screen.getAllByText('Hidden')).toHaveLength(2);
    expect(commitHistory).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });
});
