import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type MutableRefObject,
} from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { flushSync } from 'react-dom';
import {
  MdClose,
  MdDelete,
  MdGavel,
  MdInfo,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdLayers,
  MdPlaylistAdd,
  MdRedo,
  MdSearch,
  MdSettings,
  MdUndo,
  MdUnfoldLess,
  MdUnfoldMore,
  MdVisibility,
  MdVisibilityOff,
} from 'react-icons/md';
import {
  ActionIcon,
  Box,
  Button,
  Flex,
  Group,
  Paper,
  Select,
  Switch,
  Tabs,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { VerseRange } from '@/api/generateVerse';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { BlocksSyncCollapsedRow } from '@/pages/Verses/components/BlocksSyncCollapsedRow';
import {
  BLOCKS_SYNC_LINE_ROW_GAP,
  BLOCKS_SYNC_LINE_ROW_HEIGHT,
  BlocksSyncLineRow,
} from '@/pages/Verses/components/BlocksSyncLineRow';
import { GenerateVerseRange } from '@/pages/Verses/components/GenerateVerseRange';
import { JudgingMark } from '@/pages/Verses/components/JudgingMark';
import { LineReferencesModal } from '@/pages/Verses/components/LineReferencesModal';
import { LineRhymeTagsModal } from '@/pages/Verses/components/LineRhymeTagsModal';
import { RoundsManagerModal } from '@/pages/Verses/components/RoundsManagerModal';
import { SpeakerRunToggle } from '@/pages/Verses/components/SpeakerRunToggle';
import { SpeakersManagerModal } from '@/pages/Verses/components/SpeakersManagerModal';
import { VerseGroupModal } from '@/pages/Verses/components/VerseGroupModal';
import { VerseGroupReferencesModal } from '@/pages/Verses/components/VerseGroupReferencesModal';
import { VerseGroupsSidebar } from '@/pages/Verses/components/VerseGroupsSidebar';
import { useBattleVersesEditorHistory } from '@/pages/Verses/context/BattleVersesEditorHistoryContext';
import { useBattleVersesYoutube } from '@/pages/Verses/context/BattleVersesYoutubeContext';
import { useBlocksSyncDragSelect } from '@/pages/Verses/hooks/useBlocksSyncDragSelect';
import { usePlaybackFollow } from '@/pages/Verses/hooks/usePlaybackFollow';
import { usePlayingLine } from '@/pages/Verses/hooks/usePlayingLine';
import {
  patchBattleVersesEditorCache,
  readBattleVersesEditorCache,
} from '@/pages/Verses/lib/battle-verses-editor-cache';
import type { BattleVersesWorkspaceUiSnapshot } from '@/pages/Verses/lib/battle-verses-history';
import {
  applyCheckboxSelection,
  checkConsecutiveSelection,
} from '@/pages/Verses/lib/blocks-sync-selection';
import { getJudgingMove, moveLinesToJudging } from '@/pages/Verses/lib/judging-lines';
import { addMulti } from '@/pages/Verses/lib/multis';
import {
  isReferenceComplete,
  remapReferenceLineIds,
  removeReferencesForLineIds,
  removeReferencesForVerseGroupIds,
  type EditableVerseReference,
} from '@/pages/Verses/lib/references';
import {
  getRhymeSyllablesByLineId,
  remapRhymeTagLineIds,
  removeRhymeTagsForLineIds,
  type EditableLineRhymeTag,
} from '@/pages/Verses/lib/rhyme-tags';
import type { SaveProblemPlace } from '@/pages/Verses/lib/save-problem';
import { getSpeakerColors } from '@/pages/Verses/lib/speaker-colors';
import {
  buildEditorRows,
  getRowIndexOfLine,
  includeCollapsedLines,
  pruneCollapsedRuns,
  remapCollapsedRuns,
  setEveryRunCollapsed,
  type CollapsedRuns,
} from '@/pages/Verses/lib/speaker-runs';
import {
  getLineIdsForVerseGroup,
  remapVerseGroupLineIds,
  removeLinesFromVerseGroups,
  type EditableVerseGroup,
} from '@/pages/Verses/lib/verse-groups';
import {
  parsePastedLineBlocks,
  renumberVerseLinesWithIdMap,
  replaceLinesInRange,
  setLinesHidden,
  type EditableVerseLine,
} from '@/pages/Verses/lib/verse-lines';
import { getSearchMatchingLineIds } from '@/pages/Verses/lib/verse-lines-filter';
import classes from './BlocksSyncEditorWorkspace.module.css';

type BlocksSyncEditorWorkspaceProps = {
  battleId: string;
  youtubeId?: string | null;
  /** Promo battles have no judging. */
  canMoveToJudging: boolean;
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  rhymeTags: EditableLineRhymeTag[];
  references: EditableVerseReference[];
  emceeAliases: string[];
  extraSpeakers: string[];
  removedSpeakers: string[];
  extraRounds: number[];
  removedRounds: number[];
  speakerOptions: { value: string; label: string }[];
  roundOptions: { value: string; label: string }[];
  workspaceUiRef: MutableRefObject<BattleVersesWorkspaceUiSnapshot>;
  workspaceApplyUiRef: MutableRefObject<(ui: BattleVersesWorkspaceUiSnapshot) => void>;
  /** Set here: goes to what stops a save. */
  showProblemRef?: MutableRefObject<(place: SaveProblemPlace) => void>;
  onLinesChange: (lines: EditableVerseLine[]) => void;
  /** A line was edited in its own row, after `onLinesChange`. */
  onLineEdit?: () => void;
  onVerseGroupsChange: (groups: EditableVerseGroup[]) => void;
  onRhymeTagsChange: (tags: EditableLineRhymeTag[]) => void;
  /** Multis found but not approved yet. */
  draftMultiCount?: number;
  /** Looks for multis in these lines, or in every line for null. */
  onFindMultis?: (lineIds: ReadonlySet<number> | null) => void;
  onReviewMultis?: () => void;
  onReferencesChange: (references: EditableVerseReference[]) => void;
  onExtraSpeakersChange: (speakers: string[]) => void;
  onRemovedSpeakersChange: (speakers: string[]) => void;
  onExtraRoundsChange: (rounds: number[]) => void;
  onRemovedRoundsChange: (rounds: number[]) => void;
};

function getBlockTextInputId(lineId: number) {
  return `blocks-sync-text-${lineId}`;
}

function getRunToggleId(firstLineId: number) {
  return `blocks-sync-run-${firstLineId}`;
}

const LIST_PADDING_TOP = 8;

type EditorTab = 'lyrics' | 'hidden';

const EMPTY_LIST_TEXT = {
  noLines: 'No lines yet. Click Add line, then paste or type the lyrics.',
  lyrics: 'Every line is hidden. Open Hidden lyrics to show lines again, or click Add line.',
  hidden: 'No hidden lines. Hide a line in Lyrics with its eye icon and it moves here.',
};

const EDITOR_TIPS =
  'Add line appends a line at the end. Drag from one line to another to select every line in between (the list scrolls along at its edges), or use checkboxes and Shift+click. The arrow beside a line number collapses all the lines in a row by that speaker, and Collapse all does it for every speaker; selecting the collapsed row selects every one of them. Pasting multiple lines creates one block per line. Ctrl+Enter adds a line below; Backspace on empty text deletes the line. The eye icon hides a line from the site without deleting it and moves it to the Hidden lyrics tab; save to apply it. Ctrl+F searches the lines of the open tab. Ctrl+Z / Ctrl+Shift+Z undo and redo. To record the judging, select everything one judge says and click Move to judging, then do the same for the next judge. Lines in Judging have a green gavel; Judging in the Verses list then has their comments ready. Use the play button beside a timestamp to seek the floating video. While the video plays, the highlighted line follows it unless you selected lines yourself. Turn on Highlight multis and highlight a multi to colour its syllables by how they sound; multis that rhyme get the same colours. With it off, select text within one line to add highlight references, or use the link icon for line-level references.';

function TabCount({ count }: { count: number }) {
  return (
    <Text span size="xs" c="dimmed" ff="monospace">
      {count.toLocaleString()}
    </Text>
  );
}

export function BlocksSyncEditorWorkspace({
  battleId,
  youtubeId,
  canMoveToJudging,
  lines,
  verseGroups,
  rhymeTags,
  references,
  emceeAliases,
  extraSpeakers,
  removedSpeakers,
  extraRounds,
  removedRounds,
  speakerOptions,
  roundOptions,
  workspaceUiRef,
  workspaceApplyUiRef,
  showProblemRef,
  onLinesChange,
  onLineEdit,
  onVerseGroupsChange,
  onRhymeTagsChange,
  draftMultiCount = 0,
  onFindMultis,
  onReviewMultis,
  onReferencesChange,
  onExtraSpeakersChange,
  onRemovedSpeakersChange,
  onExtraRoundsChange,
  onRemovedRoundsChange,
}: BlocksSyncEditorWorkspaceProps) {
  const { commitHistory, commitDebouncedHistory, undo, redo, canUndo, canRedo } =
    useBattleVersesEditorHistory();
  // Like Generate Verse: only the local dev console can transcribe, and a build drops it.
  const role = useCurrentUserRole();
  const canGenerateRange = import.meta.env.DEV && role === 'superadmin';
  const initialCache = useMemo(() => readBattleVersesEditorCache(battleId), [battleId]);
  const { subscribeToPlayback } = useBattleVersesYoutube();
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectionBarRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const selectionAnchorRef = useRef<number | null>(null);
  const pendingScrollTopRef = useRef(initialCache?.scrollTop ?? 0);
  const hasRestoredScrollRef = useRef(false);
  const scrollTopByTabRef = useRef<Record<EditorTab, number>>({ lyrics: 0, hidden: 0 });
  const [activeTab, setActiveTab] = useState<EditorTab>('lyrics');
  const linesByTab = useMemo(
    () => ({
      lyrics: lines.filter((line) => !line.hidden),
      hidden: lines.filter((line) => line.hidden),
    }),
    [lines]
  );
  // The list, the selection and the video work on these; edits rebuild `lines`.
  const tabLines = linesByTab[activeTab];
  const lineIndexById = useMemo(
    () => new Map(lines.map((line, index) => [line.id, index])),
    [lines]
  );
  const [pickedLineIds, setSelectedLineIds] = useState<Set<number>>(
    () => new Set(initialCache?.selectedLineIds ?? [])
  );
  // Undo and restored edits can bring back a selection from the other tab.
  const selectedLineIds = useMemo(
    () => new Set(tabLines.filter((line) => pickedLineIds.has(line.id)).map((line) => line.id)),
    [pickedLineIds, tabLines]
  );
  const [collapsedRuns, setCollapsedRuns] = useState<CollapsedRuns>(
    () => initialCache?.collapsedRuns ?? new Map()
  );
  const rows = useMemo(() => buildEditorRows(tabLines, collapsedRuns), [collapsedRuns, tabLines]);
  const speakerRuns = useMemo(() => rows.filter((row) => row.runLineCount > 0), [rows]);
  const allRunsCollapsed = speakerRuns.length > 0 && speakerRuns.every((row) => row.isCollapsed);
  const speakerColors = useMemo(() => getSpeakerColors(emceeAliases, lines), [emceeAliases, lines]);
  const [pendingReveal, setPendingReveal] = useState<{
    lineId: number;
    align: 'start' | 'center';
  } | null>(null);
  const [hoveredGroupId, setHoveredGroupId] = useState<string | null>(null);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [pendingFocusLineId, setPendingFocusLineId] = useState<number | null>(null);
  const [groupModalState, setGroupModalState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    group?: EditableVerseGroup;
  }>({ open: false, mode: 'create' });
  const [showTimestamps, setShowTimestamps] = useState(initialCache?.showTimestamps ?? true);
  const [showSpeakers, setShowSpeakers] = useState(initialCache?.showSpeakers ?? true);
  const [showRounds, setShowRounds] = useState(initialCache?.showRounds ?? true);
  const [highlightsMultis, setHighlightsMultis] = useState(false);
  const [rhymeModalLineId, setRhymeModalLineId] = useState<number | null>(null);
  const [rhymeModalDisplayIndex, setRhymeModalDisplayIndex] = useState<number | null>(null);
  const [referenceModalLineId, setReferenceModalLineId] = useState<number | null>(null);
  const [referenceModalDisplayIndex, setReferenceModalDisplayIndex] = useState<number | null>(null);
  const [verseGroupReferenceModalGroup, setVerseGroupReferenceModalGroup] =
    useState<EditableVerseGroup | null>(null);
  const [speakersManagerOpen, setSpeakersManagerOpen] = useState(false);
  const [roundsManagerOpen, setRoundsManagerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);
  const [bulkSpeakerSearch, setBulkSpeakerSearch] = useState('');

  const syncWorkspaceUiRef = useCallback(
    (patch: Partial<BattleVersesWorkspaceUiSnapshot>) => {
      workspaceUiRef.current = {
        ...workspaceUiRef.current,
        ...patch,
      };
    },
    [workspaceUiRef]
  );

  useEffect(() => {
    syncWorkspaceUiRef({
      showTimestamps,
      showSpeakers,
      showRounds,
      selectedLineIds: [...selectedLineIds],
    });
  }, [selectedLineIds, showRounds, showSpeakers, showTimestamps, syncWorkspaceUiRef]);

  const matchingLineIds = useMemo(
    () => getSearchMatchingLineIds(tabLines, searchQuery),
    [searchQuery, tabLines]
  );
  const matchingLineIdSet = useMemo(() => new Set(matchingLineIds), [matchingLineIds]);
  const activeMatchLineId = matchingLineIds[activeMatchIndex] ?? null;
  const hasSearchQuery = searchQuery.trim().length > 0;
  const matchPositionLabel =
    matchingLineIds.length > 0
      ? `${activeMatchIndex + 1}/${matchingLineIds.length}`
      : hasSearchQuery
        ? '0/0'
        : null;

  const updateSelectedLineIds = useCallback(
    (updater: Set<number> | ((prev: Set<number>) => Set<number>)) => {
      setSelectedLineIds((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (next.size === 0) {
          selectionAnchorRef.current = null;
        }
        return next;
      });
    },
    []
  );

  const clearSelection = useCallback(() => {
    selectionAnchorRef.current = null;
    setActiveGroupId(null);
    updateSelectedLineIds(() => new Set());
  }, [updateSelectedLineIds]);

  const focusedGroup = useMemo(() => {
    const groupId = activeGroupId ?? hoveredGroupId;
    if (!groupId) {
      return null;
    }

    return verseGroups.find((group) => group.id === groupId) ?? null;
  }, [activeGroupId, hoveredGroupId, verseGroups]);

  const focusedGroupLineIds = useMemo(
    () => new Set(focusedGroup ? getLineIdsForVerseGroup(lines, focusedGroup) : []),
    [focusedGroup, lines]
  );

  useEffect(() => {
    setCollapsedRuns((current) =>
      pruneCollapsedRuns(current, [linesByTab.lyrics, linesByTab.hidden])
    );
  }, [collapsedRuns, linesByTab]);

  const setRunCollapsed = useCallback(
    (startLineId: number, endLineId: number, collapsed: boolean) => {
      setCollapsedRuns((current) => {
        const next = new Map(current);
        if (collapsed) {
          next.set(startLineId, endLineId);
        } else {
          next.delete(startLineId);
        }
        return next;
      });
    },
    []
  );

  /** The index of the row showing a line. Expands its run and returns null while it is collapsed. */
  const revealLineRow = useCallback(
    (lineIndex: number) => {
      const rowIndex = getRowIndexOfLine(rows, lineIndex);
      const row = rows[rowIndex];
      if (row?.isCollapsed) {
        setRunCollapsed(tabLines[row.startIndex]!.id, tabLines[row.endIndex]!.id, false);
        return null;
      }
      return rowIndex;
    },
    [rows, setRunCollapsed, tabLines]
  );

  const getRowKey = useCallback(
    (rowIndex: number) => {
      const row = rows[rowIndex];
      return row
        ? `${row.isCollapsed ? 'run' : 'line'}-${tabLines[row.startIndex]!.id}`
        : `row-${rowIndex}`;
    },
    [rows, tabLines]
  );

  const virtualizer = useVirtualizer({
    count: rows.length,
    getItemKey: getRowKey,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => BLOCKS_SYNC_LINE_ROW_HEIGHT,
    gap: BLOCKS_SYNC_LINE_ROW_GAP,
    overscan: 10,
  });

  const { handleMouseDownCapture, isPressed } = useBlocksSyncDragSelect({
    listRef: scrollRef,
    lines: tabLines,
    selectedLineIds,
    getLineIndexAtOffset: (offset) => {
      const rowsOffset = Math.max(0, offset - LIST_PADDING_TOP);
      const rowIndex =
        rowsOffset < virtualizer.getTotalSize()
          ? virtualizer.getVirtualItemForOffset(rowsOffset)?.index
          : undefined;
      return rowIndex === undefined ? null : (rows[rowIndex]?.startIndex ?? null);
    },
    onSelect: (lineIds, anchorLineId) => {
      setActiveGroupId(null);
      selectionAnchorRef.current = anchorLineId;
      updateSelectedLineIds(includeCollapsedLines(lineIds, tabLines, rows));
    },
  });

  const playingTimestamp = usePlayingLine(subscribeToPlayback, tabLines);

  const { adoptSelection, remapFollowedLine, isFollowedSelection } = usePlaybackFollow({
    subscribeToPlayback,
    lines: tabLines,
    selectedLineIds,
    isWaiting: () => {
      const bar = selectionBarRef.current;
      return (
        isPressed() ||
        groupModalState.open ||
        Boolean(
          bar?.matches(':hover') || bar?.querySelector('[data-expanded], button:focus-visible')
        )
      );
    },
    isTyping: () => {
      const focused = document.activeElement;
      return (
        focused === searchInputRef.current ||
        Boolean(
          focused?.matches('textarea, input:not([type="checkbox"])') &&
          scrollRef.current?.contains(focused)
        )
      );
    },
    isLineInView: (lineId) => {
      const list = scrollRef.current?.getBoundingClientRect();
      const editorRow =
        rows[
          getRowIndexOfLine(
            rows,
            tabLines.findIndex((line) => line.id === lineId)
          )
        ];
      const row = scrollRef.current
        ?.querySelector(`[data-line-id="${editorRow ? tabLines[editorRow.startIndex]!.id : ''}"]`)
        ?.getBoundingClientRect();
      return Boolean(list && row && row.bottom > list.top && row.top < list.bottom);
    },
    onFollow: (lineId) => {
      selectionAnchorRef.current = lineId;
      setActiveGroupId(null);
      setSelectedLineIds(new Set([lineId]));
    },
    onScrollToLine: (lineIndex) => {
      const list = scrollRef.current;
      const rowIndex = getRowIndexOfLine(rows, lineIndex);
      const offset = virtualizer.getOffsetForIndex(rowIndex, 'center')?.[0];
      const isNear =
        list != null &&
        offset !== undefined &&
        Math.abs(offset - list.scrollTop) < list.clientHeight;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      virtualizer.scrollToIndex(rowIndex, {
        align: 'center',
        behavior: isNear && !reducedMotion ? 'smooth' : 'auto',
      });
    },
  });

  useEffect(() => {
    workspaceApplyUiRef.current = (ui) => {
      setShowTimestamps(ui.showTimestamps);
      setShowSpeakers(ui.showSpeakers);
      setShowRounds(ui.showRounds);
      setSelectedLineIds(new Set(ui.selectedLineIds));
      selectionAnchorRef.current = ui.selectedLineIds[0] ?? null;
      adoptSelection(ui.selectedLineIds);
    };
  }, [adoptSelection, workspaceApplyUiRef]);

  const changeTab = useCallback(
    (tab: EditorTab) => {
      scrollTopByTabRef.current[activeTab] = scrollRef.current?.scrollTop ?? 0;
      setActiveTab(tab);
      setSearchQuery('');
      clearSelection();
      adoptSelection([]);
    },
    [activeTab, adoptSelection, clearSelection]
  );

  useLayoutEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollTopByTabRef.current[activeTab];
    }
  }, [activeTab]);

  const handleSelectGroup = useCallback(
    (group: EditableVerseGroup) => {
      const groupLineIds = getLineIdsForVerseGroup(lines, group);
      if (groupLineIds.length === 0) {
        return;
      }

      const tabLineIds = new Set(tabLines.map((line) => line.id));
      const lineIdsInTab = groupLineIds.filter((lineId) => tabLineIds.has(lineId));
      const lineIds = lineIdsInTab.length > 0 ? lineIdsInTab : groupLineIds;

      if (activeGroupId === group.id) {
        clearSelection();
        return;
      }

      if (lineIdsInTab.length === 0) {
        changeTab(activeTab === 'lyrics' ? 'hidden' : 'lyrics');
      }

      setActiveGroupId(group.id);
      selectionAnchorRef.current = lineIds[0] ?? null;
      updateSelectedLineIds(new Set(lineIds));

      setPendingReveal({ lineId: lineIds[0]!, align: 'start' });
    },
    [activeGroupId, activeTab, changeTab, clearSelection, lines, tabLines, updateSelectedLineIds]
  );

  // Hidden lines do not break up a group of shown lines, but shown ones do break up hidden lines.
  const groupableLines = activeTab === 'lyrics' ? tabLines : lines;
  const selectionResult = useMemo(
    () => checkConsecutiveSelection(groupableLines, selectedLineIds),
    [groupableLines, selectedLineIds]
  );

  const rhymeSyllablesByLineId = useMemo(() => getRhymeSyllablesByLineId(rhymeTags), [rhymeTags]);

  const referenceCountByLineId = useMemo(() => {
    const counts = new Map<number, number>();

    for (const reference of references) {
      if (reference.scope !== 'line' || reference.lineId == null) {
        continue;
      }
      counts.set(reference.lineId, (counts.get(reference.lineId) ?? 0) + 1);
    }

    return counts;
  }, [references]);

  const lineReferencesByLineId = useMemo(() => {
    const map = new Map<number, EditableVerseReference[]>();

    for (const reference of references) {
      if (reference.scope !== 'line' || reference.lineId == null) {
        continue;
      }
      const existing = map.get(reference.lineId) ?? [];
      existing.push(reference);
      map.set(reference.lineId, existing);
    }

    return map;
  }, [references]);

  const highlightReferencesByLineId = useMemo(() => {
    const map = new Map<number, EditableVerseReference[]>();

    for (const reference of references) {
      if (reference.scope !== 'highlight' || reference.lineId == null) {
        continue;
      }
      const existing = map.get(reference.lineId) ?? [];
      existing.push(reference);
      map.set(reference.lineId, existing);
    }

    return map;
  }, [references]);

  const getLineReferences = (lineId: number) => [
    ...(lineReferencesByLineId.get(lineId) ?? []),
    ...(highlightReferencesByLineId.get(lineId) ?? []),
  ];

  const rhymeModalLine = useMemo(
    () => lines.find((line) => line.id === rhymeModalLineId) ?? null,
    [lines, rhymeModalLineId]
  );

  const referenceModalLine = useMemo(
    () => lines.find((line) => line.id === referenceModalLineId) ?? null,
    [lines, referenceModalLineId]
  );

  const selectionDefaults = useMemo(() => {
    const firstLine = groupableLines[selectionResult.startIdx];
    return {
      speaker: firstLine?.speaker ?? speakerOptions[0]?.value ?? '',
      roundNumber: firstLine?.roundNumber ?? 1,
    };
  }, [groupableLines, selectionResult.startIdx, speakerOptions]);

  const handleSaveVerseGroup = useCallback(
    (group: EditableVerseGroup) => {
      flushSync(() => {
        if (groupModalState.mode === 'edit') {
          onVerseGroupsChange(
            verseGroups.map((existing) => (existing.id === group.id ? group : existing))
          );
          return;
        }

        onVerseGroupsChange([...verseGroups, group]);
        clearSelection();
      });

      commitHistory(groupModalState.mode === 'edit' ? 'verseGroups.update' : 'verseGroups.add');
    },
    [clearSelection, commitHistory, groupModalState.mode, onVerseGroupsChange, verseGroups]
  );

  const handleDeleteVerseGroup = useCallback(
    (groupId: string) => {
      flushSync(() => {
        onVerseGroupsChange(verseGroups.filter((group) => group.id !== groupId));
        onReferencesChange(removeReferencesForVerseGroupIds(references, new Set([groupId])));
        if (hoveredGroupId === groupId) {
          setHoveredGroupId(null);
        }
        if (activeGroupId === groupId) {
          setActiveGroupId(null);
          clearSelection();
        }
      });

      commitHistory('verseGroups.delete');
    },
    [
      activeGroupId,
      clearSelection,
      commitHistory,
      hoveredGroupId,
      onReferencesChange,
      onVerseGroupsChange,
      references,
      verseGroups,
    ]
  );

  const applyOrderedLinesChange = useCallback(
    (
      nextLines: EditableVerseLine[],
      options?: {
        focusIndex?: number;
        focusLineId?: number;
        removedLineIds?: Set<number>;
        /** The groups to go on with, when the change affects them. */
        verseGroups?: EditableVerseGroup[];
        historyLabel?: 'lines.add' | 'lines.delete' | 'lines.batch' | 'lines.paste' | 'lines.range';
      }
    ) => {
      flushSync(() => {
        const tagsAfterRemoval = options?.removedLineIds
          ? removeRhymeTagsForLineIds(rhymeTags, options.removedLineIds)
          : rhymeTags;
        const referencesAfterRemoval = options?.removedLineIds
          ? removeReferencesForLineIds(references, options.removedLineIds)
          : references;
        const { lines: renumbered, idMap } = renumberVerseLinesWithIdMap(nextLines);

        onLinesChange(renumbered);
        onVerseGroupsChange(remapVerseGroupLineIds(options?.verseGroups ?? verseGroups, idMap));
        onRhymeTagsChange(remapRhymeTagLineIds(tagsAfterRemoval, idMap));
        onReferencesChange(remapReferenceLineIds(referencesAfterRemoval, idMap));

        updateSelectedLineIds((prev) => {
          const next = new Set<number>();
          for (const oldId of prev) {
            if (options?.removedLineIds?.has(oldId)) {
              continue;
            }
            const mapped = idMap.get(oldId);
            if (mapped !== undefined) {
              next.add(mapped);
            }
          }
          return next;
        });

        remapFollowedLine(idMap);
        setCollapsedRuns((current) => remapCollapsedRuns(current, idMap));

        if (selectionAnchorRef.current !== null) {
          selectionAnchorRef.current =
            idMap.get(selectionAnchorRef.current) ?? selectionAnchorRef.current;
        }

        if (options?.focusIndex !== undefined) {
          setPendingFocusLineId(options.focusIndex);
        } else if (options?.focusLineId !== undefined) {
          const mappedFocus = idMap.get(options.focusLineId);
          if (mappedFocus !== undefined) {
            setPendingFocusLineId(mappedFocus);
          }
        }

        if (options?.removedLineIds?.has(rhymeModalLineId ?? -1)) {
          setRhymeModalLineId(null);
          setRhymeModalDisplayIndex(null);
        } else if (rhymeModalLineId !== null) {
          const mappedRhymeLine = idMap.get(rhymeModalLineId);
          if (mappedRhymeLine !== undefined) {
            setRhymeModalLineId(mappedRhymeLine);
          }
        }

        if (options?.removedLineIds?.has(referenceModalLineId ?? -1)) {
          setReferenceModalLineId(null);
          setReferenceModalDisplayIndex(null);
        } else if (referenceModalLineId !== null) {
          const mappedReferenceLine = idMap.get(referenceModalLineId);
          if (mappedReferenceLine !== undefined) {
            setReferenceModalLineId(mappedReferenceLine);
          }
        }
      });

      commitHistory(options?.historyLabel ?? 'lines.batch');
    },
    [
      commitHistory,
      onLinesChange,
      onReferencesChange,
      onRhymeTagsChange,
      onVerseGroupsChange,
      referenceModalLineId,
      references,
      remapFollowedLine,
      rhymeModalLineId,
      rhymeTags,
      updateSelectedLineIds,
      verseGroups,
    ]
  );

  const handleOpenReferences = useCallback((lineId: number, displayIndex: number) => {
    setReferenceModalLineId(lineId);
    setReferenceModalDisplayIndex(displayIndex);
  }, []);

  useEffect(() => {
    if (!showProblemRef) {
      return;
    }

    showProblemRef.current = (place) => {
      if ('verseGroupId' in place) {
        setVerseGroupReferenceModalGroup(
          verseGroups.find((group) => group.id === place.verseGroupId) ?? null
        );
        return;
      }

      const lineIndex = lines.findIndex((line) => line.id === place.lineId);
      const line = lines[lineIndex];
      if (!line) {
        return;
      }

      const tab = line.hidden ? 'hidden' : 'lyrics';
      if (tab !== activeTab) {
        changeTab(tab);
      }
      setPendingReveal({ lineId: line.id, align: 'center' });
      if (place.opensReferences) {
        handleOpenReferences(line.id, lineIndex + 1);
      }
    };
  }, [activeTab, changeTab, handleOpenReferences, lines, showProblemRef, verseGroups]);

  const handleHighlightReferenceSave = useCallback(
    (reference: EditableVerseReference) => {
      flushSync(() => {
        const existingIndex = references.findIndex((item) => item.id === reference.id);
        if (existingIndex === -1) {
          onReferencesChange([...references, reference]);
          return;
        }

        onReferencesChange(references.map((item) => (item.id === reference.id ? reference : item)));
      });
      commitHistory('references.update');
    },
    [commitHistory, onReferencesChange, references]
  );

  const handleHighlightReferenceRemove = useCallback(
    (referenceId: string) => {
      flushSync(() => {
        onReferencesChange(references.filter((item) => item.id !== referenceId));
      });
      commitHistory('references.update');
    },
    [commitHistory, onReferencesChange, references]
  );

  const handleLineChange = useCallback(
    (lineId: number, patch: Partial<EditableVerseLine>) => {
      flushSync(() => {
        onLinesChange(lines.map((line) => (line.id === lineId ? { ...line, ...patch } : line)));
      });
      commitDebouncedHistory('lines.update');
      onLineEdit?.();
    },
    [commitDebouncedHistory, lines, onLineEdit, onLinesChange]
  );

  const handleToggleSelect = useCallback(
    (lineId: number, shiftKey: boolean) => {
      setActiveGroupId(null);
      const replacesFollowedLine = !shiftKey && isFollowedSelection(selectedLineIds, lineId);
      updateSelectedLineIds((prev) => {
        const result = applyCheckboxSelection(
          tabLines,
          replacesFollowedLine ? new Set() : prev,
          lineId,
          shiftKey,
          selectionAnchorRef.current
        );
        selectionAnchorRef.current = result.anchorLineId;
        return shiftKey
          ? includeCollapsedLines(result.selectedLineIds, tabLines, rows)
          : result.selectedLineIds;
      });
    },
    [isFollowedSelection, rows, selectedLineIds, tabLines, updateSelectedLineIds]
  );

  const handleToggleSelectRun = useCallback(
    (firstLineId: number, runLineIds: number[], shiftKey: boolean) => {
      if (shiftKey && selectionAnchorRef.current !== null) {
        handleToggleSelect(firstLineId, true);
        return;
      }

      setActiveGroupId(null);
      selectionAnchorRef.current = firstLineId;
      const kept = isFollowedSelection(selectedLineIds, firstLineId)
        ? new Set<number>()
        : selectedLineIds;
      const isWholeRunSelected = runLineIds.every((lineId) => kept.has(lineId));
      const next = new Set(kept);
      for (const lineId of runLineIds) {
        if (isWholeRunSelected) {
          next.delete(lineId);
        } else {
          next.add(lineId);
        }
      }
      updateSelectedLineIds(next);
    },
    [handleToggleSelect, isFollowedSelection, selectedLineIds, updateSelectedLineIds]
  );

  const handleToggleRun = useCallback(
    (startLineId: number, endLineId: number, collapsed: boolean) => {
      flushSync(() => setRunCollapsed(startLineId, endLineId, collapsed));
      // The row was swapped for another one, so the arrow just used is gone.
      document.getElementById(getRunToggleId(startLineId))?.focus({ preventScroll: true });
    },
    [setRunCollapsed]
  );

  const handleToggleAllRuns = () => {
    const nextRuns = setEveryRunCollapsed(collapsedRuns, tabLines, !allRunsCollapsed);
    const scrollTop = scrollRef.current?.scrollTop ?? 0;
    // Without the list's padding, as scrollToIndex does, so the same row is found again.
    const topRow = scrollTop > 0 ? virtualizer.getVirtualItemForOffset(scrollTop) : undefined;
    const topLineIndex = topRow && rows[topRow.index]?.startIndex;

    flushSync(() => setCollapsedRuns(nextRuns));
    if (topLineIndex !== undefined) {
      virtualizer.scrollToIndex(
        getRowIndexOfLine(buildEditorRows(tabLines, nextRuns), topLineIndex),
        { align: 'start' }
      );
    }
  };

  const handleDeleteLine = useCallback(
    (lineId: number) => {
      const prevLine = tabLines[tabLines.findIndex((line) => line.id === lineId) - 1];

      applyOrderedLinesChange(
        lines.filter((line) => line.id !== lineId),
        {
          removedLineIds: new Set([lineId]),
          focusLineId: prevLine?.id,
          historyLabel: 'lines.delete',
        }
      );
    },
    [applyOrderedLinesChange, lines, tabLines]
  );

  const handleDeleteSelected = useCallback(() => {
    if (selectedLineIds.size === 0) {
      return;
    }

    applyOrderedLinesChange(
      lines.filter((line) => !selectedLineIds.has(line.id)),
      { removedLineIds: selectedLineIds, historyLabel: 'lines.delete' }
    );
    clearSelection();
  }, [applyOrderedLinesChange, clearSelection, lines, selectedLineIds]);

  const handleReplaceRange = useCallback(
    (added: EditableVerseLine[], range: VerseRange) => {
      const { lines: next, removedLineIds } = replaceLinesInRange(lines, added, range);
      applyOrderedLinesChange(next, {
        removedLineIds,
        verseGroups: removeLinesFromVerseGroups(verseGroups, lines, removedLineIds),
        historyLabel: 'lines.range',
      });
      return removedLineIds.size;
    },
    [applyOrderedLinesChange, lines, verseGroups]
  );

  const handleAddLine = useCallback(() => {
    const last = tabLines[tabLines.length - 1];
    const newLine: EditableVerseLine = {
      id: -1,
      timestamp: last?.timestamp ?? 0,
      roundNumber: last?.roundNumber ?? 1,
      speaker: last?.speaker ?? speakerOptions[0]?.value ?? '',
      text: '',
    };
    applyOrderedLinesChange([...lines, newLine], {
      focusIndex: lines.length,
      historyLabel: 'lines.add',
    });
  }, [applyOrderedLinesChange, lines, speakerOptions, tabLines]);

  const handleOpenRhymes = useCallback((lineId: number, displayIndex: number) => {
    setRhymeModalLineId(lineId);
    setRhymeModalDisplayIndex(displayIndex);
  }, []);

  const handleRhymeTagsChange = useCallback(
    (tags: EditableLineRhymeTag[]) => {
      flushSync(() => {
        onRhymeTagsChange(tags);
      });
      commitHistory('rhymeTags.update');
    },
    [commitHistory, onRhymeTagsChange]
  );

  const handleMultiSave = useCallback(
    (tag: EditableLineRhymeTag) => handleRhymeTagsChange(addMulti(rhymeTags, tag)),
    [handleRhymeTagsChange, rhymeTags]
  );

  // The line a playing video selected was not picked by the admin.
  const handleFindMultis = () =>
    onFindMultis?.(
      selectedLineIds.size === 0 || isFollowedSelection(selectedLineIds, -1)
        ? null
        : selectedLineIds
    );

  const applyBulkSpeaker = useCallback(
    (speaker: string) => {
      if (!speaker || selectedLineIds.size === 0) {
        return;
      }

      flushSync(() => {
        onLinesChange(
          lines.map((line) => (selectedLineIds.has(line.id) ? { ...line, speaker } : line))
        );
      });
      commitHistory('bulk.speaker');
    },
    [commitHistory, lines, onLinesChange, selectedLineIds]
  );

  const applyBulkRound = useCallback(
    (roundNumber: number | null) => {
      if (roundNumber === null || selectedLineIds.size === 0) {
        return;
      }

      flushSync(() => {
        onLinesChange(
          lines.map((line) => (selectedLineIds.has(line.id) ? { ...line, roundNumber } : line))
        );
      });
      commitHistory('bulk.round');
    },
    [commitHistory, lines, onLinesChange, selectedLineIds]
  );

  const marksJudging = canMoveToJudging && activeTab === 'lyrics';
  const judgingMove = useMemo(
    () =>
      marksJudging && selectedLineIds.size > 0
        ? getJudgingMove(lines, selectedLineIds, emceeAliases)
        : null,
    [emceeAliases, lines, marksJudging, selectedLineIds]
  );

  const handleMoveToJudging = useCallback(() => {
    const moved = moveLinesToJudging(lines, selectedLineIds, emceeAliases);
    const count = selectedLineIds.size;
    flushSync(() => {
      onLinesChange(moved.lines);
      clearSelection();
    });
    commitHistory('bulk.judging');
    notifications.show({
      title: `Moved ${count} line${count === 1 ? '' : 's'} to ${moved.speaker}`,
      message:
        'After saving, open Judging from the battle’s More menu on the Battles page to pick the judge and the vote.',
      color: 'green',
    });
  }, [clearSelection, commitHistory, emceeAliases, lines, onLinesChange, selectedLineIds]);

  const applyHidden = useCallback(
    (lineIds: ReadonlySet<number>, hidden: boolean) => {
      const stayingLines = tabLines.filter((line) => !lineIds.has(line.id));
      flushSync(() => {
        onLinesChange(setLinesHidden(lines, lineIds, hidden));
        setActiveGroupId(null);
        updateSelectedLineIds(
          (prev) => new Set([...prev].filter((lineId) => !lineIds.has(lineId)))
        );
      });
      remapFollowedLine(new Map(stayingLines.map((line) => [line.id, line.id])));
      commitHistory(hidden ? 'lines.hide' : 'lines.show');
    },
    [commitHistory, lines, onLinesChange, remapFollowedLine, tabLines, updateSelectedLineIds]
  );

  const handleHiddenChange = useCallback(
    (lineId: number, hidden: boolean) => applyHidden(new Set([lineId]), hidden),
    [applyHidden]
  );

  const handleTextPaste = useCallback(
    (_lineId: number, lineIndex: number, event: ClipboardEvent<HTMLTextAreaElement>) => {
      const pastedLines = parsePastedLineBlocks(event.clipboardData.getData('text'));
      if (pastedLines.length <= 1) {
        return;
      }

      event.preventDefault();

      const current = lines[lineIndex];
      if (!current) {
        return;
      }

      const textarea = event.currentTarget;
      const before = current.text.slice(0, textarea.selectionStart);
      const after = current.text.slice(textarea.selectionEnd);
      const [firstLine, ...restLines] = pastedLines;

      const insertedLines: EditableVerseLine[] = restLines.map((text) => ({
        id: -1,
        timestamp: current.timestamp,
        roundNumber: current.roundNumber,
        speaker: current.speaker,
        text,
        hidden: current.hidden,
      }));

      const next = [...lines];
      next[lineIndex] = { ...current, text: before + firstLine + after };
      next.splice(lineIndex + 1, 0, ...insertedLines);

      applyOrderedLinesChange(next, {
        focusIndex: lineIndex + insertedLines.length,
        historyLabel: 'lines.paste',
      });
    },
    [applyOrderedLinesChange, lines]
  );

  const handleTextKeyDown = useCallback(
    (lineId: number, lineIndex: number, event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        const current = lines[lineIndex];
        const newLine: EditableVerseLine = {
          id: -1,
          timestamp: current?.timestamp ?? 0,
          roundNumber: current?.roundNumber ?? 1,
          speaker: current?.speaker ?? speakerOptions[0]?.value ?? '',
          text: '',
          hidden: current?.hidden,
        };

        const next = [...lines];
        next.splice(lineIndex + 1, 0, newLine);
        applyOrderedLinesChange(next, { focusIndex: lineIndex + 1, historyLabel: 'lines.add' });
        return;
      }

      const tabIndex = tabLines.findIndex((line) => line.id === lineId);

      if (event.key === 'Backspace' && event.currentTarget.value === '') {
        event.preventDefault();
        if (tabLines.length <= 1) {
          return;
        }

        const prevLine = tabLines[tabIndex - 1];
        applyOrderedLinesChange(
          lines.filter((line) => line.id !== lineId),
          {
            removedLineIds: new Set([lineId]),
            focusLineId: prevLine?.id,
            historyLabel: 'lines.delete',
          }
        );
        return;
      }

      if (event.key === 'ArrowUp' && event.altKey) {
        event.preventDefault();
        const prevLine = tabLines[tabIndex - 1];
        if (prevLine) {
          setPendingFocusLineId(prevLine.id);
        }
        return;
      }

      if (event.key === 'ArrowDown' && event.altKey) {
        event.preventDefault();
        const nextLine = tabLines[tabIndex + 1];
        if (nextLine) {
          setPendingFocusLineId(nextLine.id);
        }
      }
    },
    [applyOrderedLinesChange, lines, speakerOptions, tabLines]
  );

  const persistEditorUi = useCallback(
    (
      patch: Partial<{
        scrollTop: number;
        selectedLineIds: number[];
        showTimestamps: boolean;
        showSpeakers: boolean;
        showRounds: boolean;
        collapsedRuns: CollapsedRuns;
      }>
    ) => {
      patchBattleVersesEditorCache(battleId, patch);
    },
    [battleId]
  );

  useLayoutEffect(() => {
    hasRestoredScrollRef.current = false;
    pendingScrollTopRef.current = initialCache?.scrollTop ?? 0;
  }, [battleId, initialCache?.scrollTop]);

  useLayoutEffect(() => {
    const scrollTop = pendingScrollTopRef.current;
    const scrollElement = scrollRef.current;

    if (hasRestoredScrollRef.current || scrollTop <= 0 || !scrollElement || lines.length === 0) {
      return;
    }

    requestAnimationFrame(() => {
      if (!scrollRef.current || hasRestoredScrollRef.current) {
        return;
      }

      scrollRef.current.scrollTop = scrollTop;
      hasRestoredScrollRef.current = true;
    });
  }, [lines.length]);

  useEffect(() => {
    const scrollElement = scrollRef.current;
    // The editor always reopens on Lyrics, so only that position is worth keeping.
    if (!scrollElement || activeTab !== 'lyrics') {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const handleScroll = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        persistEditorUi({ scrollTop: scrollElement.scrollTop });
      }, 100);
    };

    scrollElement.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      scrollElement.removeEventListener('scroll', handleScroll);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [activeTab, persistEditorUi]);

  useEffect(() => {
    persistEditorUi({ selectedLineIds: [...selectedLineIds] });
  }, [persistEditorUi, selectedLineIds]);

  useEffect(() => {
    persistEditorUi({ showTimestamps, showSpeakers, showRounds });
  }, [persistEditorUi, showRounds, showSpeakers, showTimestamps]);

  // On the way out: the cache only exists after an edit, often later than the collapse.
  useEffect(() => () => persistEditorUi({ collapsedRuns }), [collapsedRuns, persistEditorUi]);

  useEffect(() => {
    if (pendingFocusLineId === null) {
      return;
    }

    const lineIndex = tabLines.findIndex((line) => line.id === pendingFocusLineId);
    if (lineIndex === -1) {
      setPendingFocusLineId(null);
      return;
    }

    const rowIndex = revealLineRow(lineIndex);
    if (rowIndex === null) {
      return;
    }

    virtualizer.scrollToIndex(rowIndex, { align: 'center' });

    requestAnimationFrame(() => {
      const element = document.getElementById(
        getBlockTextInputId(pendingFocusLineId)
      ) as HTMLTextAreaElement | null;

      if (element) {
        element.focus();
        const length = element.value.length;
        element.setSelectionRange(length, length);
      }

      setPendingFocusLineId(null);
    });
  }, [pendingFocusLineId, revealLineRow, tabLines, virtualizer]);

  useEffect(() => {
    if (pendingReveal === null) {
      return;
    }

    const lineIndex = tabLines.findIndex((line) => line.id === pendingReveal.lineId);
    const rowIndex = lineIndex === -1 ? -1 : revealLineRow(lineIndex);
    if (rowIndex === null) {
      return;
    }

    if (rowIndex !== -1) {
      virtualizer.scrollToIndex(rowIndex, { align: pendingReveal.align });
    }
    setPendingReveal(null);
  }, [pendingReveal, revealLineRow, tabLines, virtualizer]);

  useEffect(() => {
    setActiveMatchIndex(0);
  }, [searchQuery]);

  useEffect(() => {
    if (activeMatchLineId === null) {
      return;
    }

    setPendingReveal({ lineId: activeMatchLineId, align: 'center' });
  }, [activeMatchLineId, lines]);

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [redo, undo]);

  const goToNextMatch = useCallback(() => {
    if (matchingLineIds.length === 0) {
      return;
    }

    setActiveMatchIndex((current) => (current + 1) % matchingLineIds.length);
  }, [matchingLineIds.length]);

  const goToPreviousMatch = useCallback(() => {
    if (matchingLineIds.length === 0) {
      return;
    }

    setActiveMatchIndex(
      (current) => (current - 1 + matchingLineIds.length) % matchingLineIds.length
    );
  }, [matchingLineIds.length]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setActiveMatchIndex(0);
  }, []);

  const batchedHistoryCommitRef = useRef<{
    labels: Set<Parameters<typeof commitHistory>[0]>;
    scheduled: boolean;
  }>({ labels: new Set(), scheduled: false });

  const scheduleHistoryCommit = useCallback(
    (label: Parameters<typeof commitHistory>[0]) => {
      const batch = batchedHistoryCommitRef.current;
      batch.labels.add(label);

      if (batch.scheduled) {
        return;
      }

      batch.scheduled = true;
      queueMicrotask(() => {
        const labels = [...batch.labels];
        batch.labels.clear();
        batch.scheduled = false;
        const lastLabel = labels[labels.length - 1];
        if (lastLabel) {
          commitHistory(lastLabel);
        }
      });
    },
    [commitHistory]
  );

  useEffect(() => {
    if (selectedLineIds.size === 0 || groupModalState.open) {
      return;
    }

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      clearSelection();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [clearSelection, groupModalState.open, selectedLineIds.size]);

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <Flex style={{ flex: 1, minHeight: 0 }} gap={0}>
      <Tabs
        value={activeTab}
        onChange={(tab) => changeTab(tab as EditorTab)}
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        <Tabs.List px="sm">
          <Tabs.Tab value="lyrics" rightSection={<TabCount count={linesByTab.lyrics.length} />}>
            Lyrics
          </Tabs.Tab>
          <Tabs.Tab value="hidden" rightSection={<TabCount count={linesByTab.hidden.length} />}>
            Hidden lyrics
          </Tabs.Tab>
        </Tabs.List>

        <Paper className={classes.toolbar} radius={0}>
          <div className={classes.toolbarRow}>
            <div className={classes.toolbarGroups}>
              <div role="group" aria-label="History" className={classes.toolbarGroup} data-tight>
                <Tooltip label="Undo (Ctrl+Z)" withArrow>
                  <ActionIcon
                    variant="subtle"
                    color="gray"
                    size={30}
                    aria-label="Undo"
                    disabled={!canUndo}
                    onClick={undo}
                  >
                    <MdUndo size={18} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Redo (Ctrl+Shift+Z)" withArrow>
                  <ActionIcon
                    variant="subtle"
                    color="gray"
                    size={30}
                    aria-label="Redo"
                    disabled={!canRedo}
                    onClick={redo}
                  >
                    <MdRedo size={18} />
                  </ActionIcon>
                </Tooltip>
              </div>
              <div role="group" aria-label="Lines" className={classes.toolbarGroup}>
                {activeTab === 'lyrics' ? (
                  <Button
                    size="xs"
                    variant="light"
                    leftSection={<MdPlaylistAdd size={16} />}
                    onClick={handleAddLine}
                  >
                    Add line
                  </Button>
                ) : null}
                {canGenerateRange && youtubeId ? (
                  <GenerateVerseRange
                    battleId={battleId}
                    youtubeId={youtubeId}
                    emceeAliases={emceeAliases}
                    lines={lines}
                    onReplace={handleReplaceRange}
                  />
                ) : null}
              </div>
            </div>
            <div className={classes.toolbarEnd}>
              <TextInput
                ref={searchInputRef}
                size="xs"
                className={classes.toolbarSearch}
                placeholder="Search lines (Ctrl+F)"
                value={searchQuery}
                leftSection={<MdSearch size={14} />}
                rightSectionWidth={hasSearchQuery ? 92 : 42}
                rightSection={
                  <Group gap={2} wrap="nowrap" justify="flex-end">
                    {matchPositionLabel ? (
                      <Text size="xs" c="dimmed" ff="monospace">
                        {matchPositionLabel}
                      </Text>
                    ) : null}
                    {hasSearchQuery ? (
                      <>
                        <ActionIcon
                          size="sm"
                          variant="subtle"
                          color="gray"
                          aria-label="Previous match"
                          onClick={goToPreviousMatch}
                          disabled={matchingLineIds.length === 0}
                        >
                          <MdKeyboardArrowUp size={14} />
                        </ActionIcon>
                        <ActionIcon
                          size="sm"
                          variant="subtle"
                          color="gray"
                          aria-label="Next match"
                          onClick={goToNextMatch}
                          disabled={matchingLineIds.length === 0}
                        >
                          <MdKeyboardArrowDown size={14} />
                        </ActionIcon>
                        <ActionIcon
                          size="sm"
                          variant="subtle"
                          color="gray"
                          aria-label="Clear search"
                          onClick={clearSearch}
                        >
                          <MdClose size={14} />
                        </ActionIcon>
                      </>
                    ) : null}
                  </Group>
                }
                onChange={(event) => setSearchQuery(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && event.shiftKey) {
                    event.preventDefault();
                    goToPreviousMatch();
                    return;
                  }

                  if (event.key === 'Enter') {
                    event.preventDefault();
                    goToNextMatch();
                    return;
                  }

                  if (event.key === 'Escape') {
                    event.preventDefault();
                    if (hasSearchQuery) {
                      clearSearch();
                      return;
                    }

                    searchInputRef.current?.blur();
                  }
                }}
              />
              <Tooltip label={EDITOR_TIPS} multiline w={280} withArrow>
                <ActionIcon variant="subtle" color="gray" size={30} aria-label="Editor tips">
                  <MdInfo size={18} />
                </ActionIcon>
              </Tooltip>
            </div>
          </div>
          <div className={classes.toolbarRow}>
            <div className={classes.toolbarGroups}>
              <div role="group" aria-label="List view" className={classes.toolbarGroup}>
                <Button
                  size="compact-xs"
                  w={110}
                  variant="default"
                  disabled={speakerRuns.length === 0}
                  leftSection={
                    allRunsCollapsed ? <MdUnfoldMore size={14} /> : <MdUnfoldLess size={14} />
                  }
                  onClick={handleToggleAllRuns}
                >
                  {allRunsCollapsed ? 'Expand all' : 'Collapse all'}
                </Button>
              </div>
              <div role="group" aria-label="Columns" className={classes.toolbarGroup}>
                <Switch
                  size="xs"
                  label="Timestamps"
                  checked={showTimestamps}
                  onChange={(event) => {
                    flushSync(() => {
                      setShowTimestamps(event.currentTarget.checked);
                    });
                    commitHistory('ui.toggleTimestamps');
                  }}
                />
                <Group gap={4} wrap="nowrap">
                  <Switch
                    size="xs"
                    label="Speakers"
                    checked={showSpeakers}
                    onChange={(event) => {
                      flushSync(() => {
                        setShowSpeakers(event.currentTarget.checked);
                      });
                      commitHistory('ui.toggleSpeakers');
                    }}
                  />
                  <Tooltip label="Manage speakers" withArrow>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      size="sm"
                      aria-label="Manage speakers"
                      onClick={() => setSpeakersManagerOpen(true)}
                    >
                      <MdSettings size={14} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
                <Group gap={4} wrap="nowrap">
                  <Switch
                    size="xs"
                    label="Rounds"
                    checked={showRounds}
                    onChange={(event) => {
                      flushSync(() => {
                        setShowRounds(event.currentTarget.checked);
                      });
                      commitHistory('ui.toggleRounds');
                    }}
                  />
                  <Tooltip label="Manage rounds" withArrow>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      size="sm"
                      aria-label="Manage rounds"
                      onClick={() => setRoundsManagerOpen(true)}
                    >
                      <MdSettings size={14} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              </div>
              <div role="group" aria-label="Multis" className={classes.toolbarGroup}>
                <Tooltip
                  label="Highlight a multi in a line to colour it by its sound"
                  withArrow
                  openDelay={400}
                >
                  <Switch
                    size="xs"
                    label="Highlight multis"
                    checked={highlightsMultis}
                    onChange={(event) => setHighlightsMultis(event.currentTarget.checked)}
                  />
                </Tooltip>
                {activeTab === 'lyrics' && onFindMultis ? (
                  <Tooltip
                    label="Look for multis in the selected lines, or in all of them when none is selected"
                    withArrow
                    openDelay={400}
                  >
                    <Button size="compact-xs" variant="subtle" onClick={handleFindMultis}>
                      Find multis
                    </Button>
                  </Tooltip>
                ) : null}
                {draftMultiCount > 0 ? (
                  <Button size="compact-xs" variant="light" onClick={onReviewMultis}>
                    Review multis ({draftMultiCount.toLocaleString()})
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Paper>

        <Tabs.Panel
          value={activeTab}
          ref={scrollRef}
          className={classes.list}
          onMouseDownCapture={handleMouseDownCapture}
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            contain: 'strict',
            userSelect: 'none',
            padding: `${LIST_PADDING_TOP}px 10px 8px`,
          }}
        >
          {tabLines.length === 0 ? (
            <Text ta="center" py="xl" c="dimmed" size="sm">
              {
                EMPTY_LIST_TEXT[
                  lines.length === 0 && activeTab === 'lyrics' ? 'noLines' : activeTab
                ]
              }
            </Text>
          ) : null}
          <Box
            style={{
              height: virtualizer.getTotalSize(),
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualItems.map((virtualRow) => {
              const row = rows[virtualRow.index]!;
              const line = tabLines[row.startIndex]!;
              const lineIndex = lineIndexById.get(line.id)!;
              const runLines = tabLines.slice(row.startIndex, row.endIndex + 1);
              const speaker = line.speaker.trim();
              const speakerColor = speakerColors.get(speaker);
              const isSelected = selectedLineIds.has(line.id);
              const isGroupHovered = runLines.some((runLine) =>
                focusedGroupLineIds.has(runLine.id)
              );
              const runToggle =
                row.runLineCount > 0 ? (
                  <SpeakerRunToggle
                    id={getRunToggleId(line.id)}
                    speaker={line.speaker}
                    lineCount={row.runLineCount}
                    isCollapsed={row.isCollapsed}
                    onToggle={() =>
                      handleToggleRun(
                        line.id,
                        tabLines[row.startIndex + row.runLineCount - 1]!.id,
                        !row.isCollapsed
                      )
                    }
                  />
                ) : undefined;

              return (
                <Box
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={virtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {speakerColor ? (
                    <Box
                      aria-hidden
                      className={classes.speakerLine}
                      data-speaker-color={speakerColor}
                      data-run-start={
                        tabLines[row.startIndex - 1]?.speaker.trim() !== speaker || undefined
                      }
                      data-run-end={
                        tabLines[row.endIndex + 1]?.speaker.trim() !== speaker || undefined
                      }
                      __vars={{
                        '--speaker-color': `var(--mantine-color-${speakerColor}-6)`,
                        '--row-gap': `${BLOCKS_SYNC_LINE_ROW_GAP}px`,
                      }}
                    />
                  ) : null}
                  {row.isCollapsed ? (
                    <BlocksSyncCollapsedRow
                      lines={runLines}
                      firstDisplayIndex={lineIndex + 1}
                      lastDisplayIndex={lineIndexById.get(tabLines[row.endIndex]!.id)! + 1}
                      showTimestamps={showTimestamps}
                      showSpeakers={showSpeakers}
                      showRounds={showRounds}
                      marksJudging={marksJudging}
                      selectedLineIds={selectedLineIds}
                      isGroupHovered={isGroupHovered}
                      isSearchMatch={runLines.some((runLine) => matchingLineIdSet.has(runLine.id))}
                      isUnfinished={runLines.some(
                        (runLine) => !getLineReferences(runLine.id).every(isReferenceComplete)
                      )}
                      toggle={runToggle}
                      onToggleSelect={(firstLineId, shiftKey) =>
                        handleToggleSelectRun(
                          firstLineId,
                          runLines.map((runLine) => runLine.id),
                          shiftKey
                        )
                      }
                    />
                  ) : (
                    <BlocksSyncLineRow
                      line={line}
                      lineIndex={lineIndex}
                      displayIndex={lineIndex + 1}
                      speakerOptions={speakerOptions}
                      roundOptions={roundOptions}
                      verseGroups={verseGroups}
                      currentBattleId={battleId}
                      showTimestamps={showTimestamps}
                      showSpeakers={showSpeakers}
                      showRounds={showRounds}
                      marksJudging={marksJudging}
                      isPlaying={playingTimestamp === line.timestamp}
                      isSelected={isSelected}
                      isGroupHovered={isGroupHovered}
                      isSearchMatch={matchingLineIdSet.has(line.id)}
                      isActiveSearchMatch={line.id === activeMatchLineId}
                      rhymeSyllables={rhymeSyllablesByLineId.get(line.id)}
                      multiTags={highlightsMultis ? rhymeTags : undefined}
                      hasReferences={(referenceCountByLineId.get(line.id) ?? 0) > 0}
                      allReferences={references}
                      lineReferences={lineReferencesByLineId.get(line.id) ?? []}
                      highlightReferences={highlightReferencesByLineId.get(line.id) ?? []}
                      allLines={lines}
                      runToggle={runToggle}
                      onToggleSelect={handleToggleSelect}
                      onOpenRhymes={(lineId) => handleOpenRhymes(lineId, lineIndex + 1)}
                      onOpenReferences={(lineId) => handleOpenReferences(lineId, lineIndex + 1)}
                      onLineChange={handleLineChange}
                      onHiddenChange={handleHiddenChange}
                      onDelete={handleDeleteLine}
                      onTextKeyDown={handleTextKeyDown}
                      onTextPaste={handleTextPaste}
                      onMultiSave={handleMultiSave}
                      onHighlightReferenceSave={handleHighlightReferenceSave}
                      onHighlightReferenceRemove={handleHighlightReferenceRemove}
                      textInputId={getBlockTextInputId(line.id)}
                    />
                  )}
                </Box>
              );
            })}
          </Box>
        </Tabs.Panel>

        <Flex className={classes.selectionBar}>
          {selectedLineIds.size > 0 ? (
            <Group ref={selectionBarRef} gap="sm" wrap="nowrap">
              <Button
                size="xs"
                variant="default"
                leftSection={<MdClose size={14} />}
                onClick={clearSelection}
              >
                Deselect all
              </Button>
              <Button
                size="xs"
                variant="light"
                leftSection={<MdLayers size={14} />}
                disabled={!selectionResult.consecutive}
                onClick={() => setGroupModalState({ open: true, mode: 'create' })}
              >
                Create verse group
              </Button>
              <Select
                size="xs"
                placeholder="Set speaker"
                data={speakerOptions}
                value={null}
                searchable
                searchValue={bulkSpeakerSearch}
                onSearchChange={setBulkSpeakerSearch}
                onChange={(value) => {
                  if (value) {
                    setBulkSpeakerSearch('');
                    applyBulkSpeaker(value);
                  }
                }}
                w={140}
                miw={108}
              />
              <Select
                size="xs"
                placeholder="Set round"
                data={roundOptions}
                value={null}
                onChange={(value) => {
                  if (value) {
                    applyBulkRound(Number(value));
                  }
                }}
                w={116}
                miw={100}
              />
              {judgingMove === 'regroup' || judgingMove === 'none' ? (
                <JudgingMark className={classes.selectionStatus} />
              ) : null}
              {judgingMove === 'move' || judgingMove === 'regroup' ? (
                <Button
                  size="xs"
                  variant="default"
                  leftSection={judgingMove === 'move' ? <MdGavel size={14} /> : null}
                  onClick={handleMoveToJudging}
                >
                  {judgingMove === 'move' ? 'Move to judging' : 'Make one judge'}
                </Button>
              ) : null}
              <Button
                size="xs"
                variant="default"
                leftSection={
                  activeTab === 'hidden' ? (
                    <MdVisibility size={14} />
                  ) : (
                    <MdVisibilityOff size={14} />
                  )
                }
                onClick={() => applyHidden(selectedLineIds, activeTab === 'lyrics')}
              >
                {activeTab === 'hidden' ? 'Show' : 'Hide'}
              </Button>
              <ActionIcon
                variant="light"
                color="red"
                aria-label="Delete selected lines"
                onClick={handleDeleteSelected}
              >
                <MdDelete size={16} />
              </ActionIcon>
            </Group>
          ) : (
            <Text size="xs" c="dimmed">
              Select lines to group, assign, hide or delete them
            </Text>
          )}
        </Flex>
      </Tabs>

      <VerseGroupsSidebar
        lines={lines}
        verseGroups={verseGroups}
        references={references}
        hoveredGroupId={hoveredGroupId}
        activeGroupId={activeGroupId}
        onHoverGroup={setHoveredGroupId}
        onSelectGroup={handleSelectGroup}
        onEditGroup={(group) => setGroupModalState({ open: true, mode: 'edit', group })}
        onOpenReferences={(group) => setVerseGroupReferenceModalGroup(group)}
        onDeleteGroup={handleDeleteVerseGroup}
      />

      <VerseGroupModal
        opened={groupModalState.open}
        onClose={() => setGroupModalState({ open: false, mode: 'create' })}
        mode={groupModalState.mode}
        group={groupModalState.group}
        speakerOptions={speakerOptions}
        roundOptions={roundOptions}
        startLineId={selectionResult.startLineId}
        endLineId={selectionResult.endLineId}
        defaultSpeaker={selectionDefaults.speaker}
        defaultRoundNumber={selectionDefaults.roundNumber}
        selectedLineCount={selectedLineIds.size}
        startDisplayIndex={(lineIndexById.get(selectionResult.startLineId) ?? -1) + 1}
        endDisplayIndex={(lineIndexById.get(selectionResult.endLineId) ?? -1) + 1}
        onSave={handleSaveVerseGroup}
      />

      <LineRhymeTagsModal
        opened={rhymeModalLineId !== null}
        onClose={() => {
          setRhymeModalLineId(null);
          setRhymeModalDisplayIndex(null);
        }}
        line={rhymeModalLine}
        displayIndex={rhymeModalDisplayIndex}
        lines={lines}
        allTags={rhymeTags}
        onChange={handleRhymeTagsChange}
      />

      <LineReferencesModal
        opened={referenceModalLineId !== null}
        onClose={() => {
          setReferenceModalLineId(null);
          setReferenceModalDisplayIndex(null);
        }}
        line={referenceModalLine}
        displayIndex={referenceModalDisplayIndex}
        lines={lines}
        verseGroups={verseGroups}
        currentBattleId={battleId}
        allReferences={references}
        onChange={(nextReferences) => {
          flushSync(() => {
            onReferencesChange(nextReferences);
          });
          commitHistory('references.update');
        }}
      />

      <VerseGroupReferencesModal
        opened={verseGroupReferenceModalGroup !== null}
        onClose={() => setVerseGroupReferenceModalGroup(null)}
        group={verseGroupReferenceModalGroup}
        lines={lines}
        verseGroups={verseGroups}
        currentBattleId={battleId}
        allReferences={references}
        onChange={(nextReferences) => {
          flushSync(() => {
            onReferencesChange(nextReferences);
          });
          commitHistory('references.update');
        }}
      />

      <SpeakersManagerModal
        opened={speakersManagerOpen}
        onClose={() => setSpeakersManagerOpen(false)}
        emceeAliases={emceeAliases}
        extraSpeakers={extraSpeakers}
        removedSpeakers={removedSpeakers}
        lines={lines}
        verseGroups={verseGroups}
        onExtraSpeakersChange={(speakers) => {
          flushSync(() => {
            onExtraSpeakersChange(speakers);
          });
          scheduleHistoryCommit('speakers.manage');
        }}
        onRemovedSpeakersChange={(speakers) => {
          flushSync(() => {
            onRemovedSpeakersChange(speakers);
          });
          scheduleHistoryCommit('speakers.manage');
        }}
      />

      <RoundsManagerModal
        opened={roundsManagerOpen}
        onClose={() => setRoundsManagerOpen(false)}
        extraRounds={extraRounds}
        removedRounds={removedRounds}
        lines={lines}
        verseGroups={verseGroups}
        onExtraRoundsChange={(rounds) => {
          flushSync(() => {
            onExtraRoundsChange(rounds);
          });
          scheduleHistoryCommit('rounds.manage');
        }}
        onRemovedRoundsChange={(rounds) => {
          flushSync(() => {
            onRemovedRoundsChange(rounds);
          });
          scheduleHistoryCommit('rounds.manage');
        }}
      />
    </Flex>
  );
}
