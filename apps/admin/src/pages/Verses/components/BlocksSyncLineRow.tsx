import { memo, useMemo, type ReactNode } from 'react';
import { formatTimestamp, JUDGING_ROUND } from '@battlerapph/utils';
import {
  MdDelete,
  MdFormatColorText,
  MdLayers,
  MdLink,
  MdPause,
  MdPlayArrow,
  MdVisibility,
  MdVisibilityOff,
} from 'react-icons/md';
import { ActionIcon, Badge, Checkbox, Select, TextInput, Tooltip } from '@mantine/core';
import { JudgingMark } from '@/pages/Verses/components/JudgingMark';
import { LineTextHighlightField } from '@/pages/Verses/components/LineTextHighlightField';
import { useBattleVersesYoutube } from '@/pages/Verses/context/BattleVersesYoutubeContext';
import type { LinePlayback } from '@/pages/Verses/hooks/usePlayingLine';
import type { EditableVerseReference } from '@/pages/Verses/lib/references';
import type { EditableLineRhymeTag, EditableRhymeSyllable } from '@/pages/Verses/lib/rhyme-tags';
import { getGroupsForLine, type EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import { parseTimestampInput } from '@/pages/Verses/lib/verse-line-timestamp';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import classes from './BlocksSyncLineRow.module.css';

export const BLOCKS_SYNC_LINE_ROW_HEIGHT = 44;
export const BLOCKS_SYNC_LINE_ROW_GAP = 1;

type BlocksSyncLineRowProps = {
  line: EditableVerseLine;
  lineIndex: number;
  displayIndex: number;
  speakerOptions: { value: string; label: string }[];
  roundOptions: { value: string; label: string }[];
  verseGroups: EditableVerseGroup[];
  currentBattleId?: string;
  allLines: EditableVerseLine[];
  showTimestamps: boolean;
  showSpeakers: boolean;
  showRounds: boolean;
  /** Marks the line when it is in Judging. */
  marksJudging: boolean;
  /** Set while the video is on this line. */
  playback?: LinePlayback;
  isSelected: boolean;
  isGroupHovered: boolean;
  isSearchMatch?: boolean;
  isActiveSearchMatch?: boolean;
  /** Collapses the run of lines by one speaker that this line starts. */
  runToggle?: ReactNode;
  /** Marked on the text; set when the line has rhyme tags. */
  rhymeSyllables?: EditableRhymeSyllable[];
  /** Every multi of the battle; set while highlighting text tags a multi. */
  multiTags?: EditableLineRhymeTag[];
  hasReferences: boolean;
  /** Every reference of the battle. */
  allReferences: EditableVerseReference[];
  lineReferences: EditableVerseReference[];
  highlightReferences: EditableVerseReference[];
  onToggleSelect: (lineId: number, shiftKey: boolean) => void;
  onOpenRhymes: (lineId: number) => void;
  onOpenReferences: (lineId: number) => void;
  onLineChange: (lineId: number, patch: Partial<EditableVerseLine>) => void;
  onHiddenChange: (lineId: number, hidden: boolean) => void;
  onDelete: (lineId: number) => void;
  onTextKeyDown: (
    lineId: number,
    lineIndex: number,
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => void;
  onTextPaste: (
    lineId: number,
    lineIndex: number,
    event: React.ClipboardEvent<HTMLTextAreaElement>
  ) => void;
  onMultiSave: (tag: EditableLineRhymeTag) => void;
  onHighlightReferenceSave: (reference: EditableVerseReference) => void;
  onHighlightReferenceRemove: (referenceId: string) => void;
  textInputId: string;
};

export const BlocksSyncLineRow = memo(
  ({
    line,
    lineIndex,
    displayIndex,
    speakerOptions,
    roundOptions,
    verseGroups,
    currentBattleId,
    allLines,
    showTimestamps,
    showSpeakers,
    showRounds,
    marksJudging,
    playback,
    isSelected,
    isGroupHovered,
    isSearchMatch = false,
    isActiveSearchMatch = false,
    runToggle,
    rhymeSyllables,
    multiTags,
    hasReferences,
    allReferences,
    lineReferences,
    highlightReferences,
    onToggleSelect,
    onOpenRhymes,
    onOpenReferences,
    onLineChange,
    onHiddenChange,
    onDelete,
    onTextKeyDown,
    onTextPaste,
    onMultiSave,
    onHighlightReferenceSave,
    onHighlightReferenceRemove,
    textInputId,
  }: BlocksSyncLineRowProps) => {
    const { hasVideo, seekTo, pause, resume } = useBattleVersesYoutube();
    const playButton =
      playback === 'playing'
        ? { tooltip: 'Pause', label: 'Pause video', onClick: pause }
        : playback === 'paused'
          ? { tooltip: 'Resume', label: 'Resume video', onClick: () => resume(line.timestamp) }
          : {
              tooltip: 'Play from timestamp',
              label: `Play video at ${formatTimestamp(line.timestamp)}`,
              onClick: () => seekTo(line.timestamp),
            };
    const lineGroups = useMemo(
      () => getGroupsForLine(line.id, verseGroups),
      [line.id, verseGroups]
    );

    const resolvedSpeakerOptions = useMemo(() => {
      if (!line.speaker || speakerOptions.some((option) => option.value === line.speaker)) {
        return speakerOptions;
      }

      return [...speakerOptions, { value: line.speaker, label: line.speaker }];
    }, [line.speaker, speakerOptions]);

    const rowClassName = [
      classes.row,
      'blocks-sync-line-row',
      isSelected
        ? classes.rowSelected
        : isActiveSearchMatch
          ? classes.rowActiveSearchMatch
          : isGroupHovered
            ? classes.rowGroupHover
            : isSearchMatch
              ? classes.rowSearchMatch
              : classes.rowDefault,
    ].join(' ');

    const handleRowMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return;
      }

      if ((event.target as HTMLElement).closest('[data-row-control]')) {
        return;
      }

      event.stopPropagation();
      event.preventDefault();
      onToggleSelect(line.id, event.shiftKey);
    };

    return (
      // Drag-select surface; each control inside stays keyboard reachable.
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div className={rowClassName} data-line-id={line.id} onMouseDown={handleRowMouseDown}>
        <div className={classes.runToggle} data-row-control={runToggle ? '' : undefined}>
          {runToggle}
        </div>
        <span className={classes.lineIndex}>{String(displayIndex).padStart(2, '0')}</span>

        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
        <div
          className={classes.checkboxWrap}
          data-row-control
          data-line-select
          onMouseDown={(event) => {
            if (event.button !== 0) {
              return;
            }

            event.stopPropagation();
            event.preventDefault();
            onToggleSelect(line.id, event.shiftKey);
          }}
        >
          <Checkbox
            size="xs"
            checked={isSelected}
            readOnly
            tabIndex={-1}
            aria-label={`Select line ${line.id}`}
            styles={{ input: { cursor: 'pointer' } }}
          />
        </div>

        {showTimestamps ? (
          <div className={classes.timestampWrap} data-row-control>
            {hasVideo ? (
              <Tooltip label={playButton.tooltip} withArrow openDelay={400}>
                <ActionIcon
                  variant={playback === 'playing' ? 'light' : 'subtle'}
                  color="blue"
                  size="sm"
                  aria-label={playButton.label}
                  onClick={playButton.onClick}
                >
                  {playback === 'playing' ? <MdPause size={16} /> : <MdPlayArrow size={16} />}
                </ActionIcon>
              </Tooltip>
            ) : null}
            <TextInput
              size="xs"
              radius="md"
              value={formatTimestamp(line.timestamp)}
              onChange={(event) => {
                const parsed = parseTimestampInput(event.currentTarget.value);
                if (parsed !== null) {
                  onLineChange(line.id, { timestamp: parsed });
                }
              }}
              styles={{
                input: {
                  fontFamily: 'var(--mantine-font-family-monospace)',
                  textAlign: 'center',
                },
              }}
            />
          </div>
        ) : null}

        {showSpeakers ? (
          <div className={classes.speakerWrap} data-row-control>
            <Select
              size="xs"
              radius="md"
              data={resolvedSpeakerOptions}
              value={line.speaker || null}
              searchable
              onChange={(value) => onLineChange(line.id, { speaker: value ?? '' })}
            />
          </div>
        ) : null}

        {showRounds ? (
          <div className={classes.roundWrap} data-row-control>
            <Select
              size="xs"
              radius="md"
              data={roundOptions}
              value={line.roundNumber != null ? String(line.roundNumber) : null}
              placeholder="R?"
              onChange={(value) =>
                onLineChange(line.id, {
                  roundNumber: value ? Number(value) : null,
                })
              }
            />
          </div>
        ) : null}

        <div className={classes.textWrap} data-row-control>
          <LineTextHighlightField
            line={line}
            textInputId={textInputId}
            currentBattleId={currentBattleId}
            verseGroups={verseGroups}
            lines={allLines}
            rhymeSyllables={rhymeSyllables}
            multiTags={multiTags}
            allReferences={allReferences}
            lineReferences={lineReferences}
            highlightReferences={highlightReferences}
            onTextChange={(text) => onLineChange(line.id, { text })}
            onTextKeyDown={(event) => onTextKeyDown(line.id, lineIndex, event)}
            onTextPaste={(event) => onTextPaste(line.id, lineIndex, event)}
            onMultiSave={onMultiSave}
            onHighlightReferenceSave={onHighlightReferenceSave}
            onHighlightReferenceRemove={onHighlightReferenceRemove}
            onOpenLineReferences={() => onOpenReferences(line.id)}
          />
        </div>

        {marksJudging && line.roundNumber === JUDGING_ROUND ? (
          <JudgingMark compact className={classes.groupBadge} />
        ) : null}

        {lineGroups.length > 0 ? (
          <Badge
            className={classes.groupBadge}
            variant="light"
            color="blue"
            size="sm"
            leftSection={<MdLayers size={12} />}
          >
            G:{lineGroups.length}
          </Badge>
        ) : null}

        <div className={classes.rowActions} data-row-control>
          <ActionIcon
            variant="subtle"
            color={hasReferences ? 'yellow' : 'gray'}
            size="sm"
            aria-label="Edit line references"
            onClick={() => onOpenReferences(line.id)}
          >
            <MdLink size={16} />
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color={rhymeSyllables ? 'blue' : 'gray'}
            size="sm"
            aria-label="Edit multi-syllable rhymes"
            onClick={() => onOpenRhymes(line.id)}
          >
            <MdFormatColorText size={16} />
          </ActionIcon>
          <Tooltip
            label={line.hidden ? 'Show on the site' : 'Hide from the site'}
            withArrow
            openDelay={400}
          >
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              aria-label={line.hidden ? 'Show line' : 'Hide line'}
              onClick={() => onHiddenChange(line.id, !line.hidden)}
            >
              {line.hidden ? <MdVisibility size={16} /> : <MdVisibilityOff size={16} />}
            </ActionIcon>
          </Tooltip>
          <ActionIcon
            variant="subtle"
            color="red"
            size="sm"
            aria-label="Delete line"
            onClick={() => onDelete(line.id)}
          >
            <MdDelete size={16} />
          </ActionIcon>
        </div>
      </div>
    );
  }
);
