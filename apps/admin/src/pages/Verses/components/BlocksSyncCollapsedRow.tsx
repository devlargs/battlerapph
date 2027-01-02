import type { ReactNode } from 'react';
import { battleRoundShortName, formatTimestamp, JUDGING_ROUND } from '@battlerapph/utils';
import { Checkbox } from '@mantine/core';
import { JudgingMark } from '@/pages/Verses/components/JudgingMark';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import classes from './BlocksSyncLineRow.module.css';

type BlocksSyncCollapsedRowProps = {
  /** Every line of the run, in order. */
  lines: EditableVerseLine[];
  firstDisplayIndex: number;
  lastDisplayIndex: number;
  showTimestamps: boolean;
  showSpeakers: boolean;
  showRounds: boolean;
  /** Marks the run when all of it is in Judging. */
  marksJudging: boolean;
  selectedLineIds: Set<number>;
  isGroupHovered: boolean;
  isSearchMatch: boolean;
  /** A line of the run has a reference that is not filled in. */
  isUnfinished: boolean;
  toggle: ReactNode;
  onToggleSelect: (firstLineId: number, shiftKey: boolean) => void;
};

function getRoundLabel(lines: EditableVerseLine[]) {
  const round = lines[0]!.roundNumber;
  if (lines.some((line) => line.roundNumber !== round)) {
    return 'Mixed';
  }
  return round == null ? 'R?' : battleRoundShortName(round);
}

/** Stands in for consecutive lines by one speaker while they are collapsed. */
export function BlocksSyncCollapsedRow({
  lines,
  firstDisplayIndex,
  lastDisplayIndex,
  showTimestamps,
  showSpeakers,
  showRounds,
  marksJudging,
  selectedLineIds,
  isGroupHovered,
  isSearchMatch,
  isUnfinished,
  toggle,
  onToggleSelect,
}: BlocksSyncCollapsedRowProps) {
  const first = lines[0]!;
  const last = lines[lines.length - 1]!;
  const selectedCount = lines.filter((line) => selectedLineIds.has(line.id)).length;
  const isPartlySelected = selectedCount > 0 && selectedCount < lines.length;

  const stateClassName =
    selectedCount > 0
      ? classes.rowSelected
      : isGroupHovered
        ? classes.rowGroupHover
        : isSearchMatch
          ? classes.rowSearchMatch
          : classes.rowDefault;

  return (
    // Same select surface as a line row; the arrow and checkbox name the controls.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={`${classes.row} ${stateClassName}`}
      data-line-id={first.id}
      data-unfinished={isUnfinished || undefined}
      onMouseDown={(event) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest('[data-row-control]')) {
          return;
        }
        event.stopPropagation();
        event.preventDefault();
        onToggleSelect(first.id, event.shiftKey);
      }}
    >
      <div className={classes.runToggle} data-row-control>
        {toggle}
      </div>
      <span className={classes.lineIndex}>{String(firstDisplayIndex).padStart(2, '0')}</span>
      <div className={classes.checkboxWrap} data-line-select>
        <Checkbox
          size="xs"
          checked={selectedCount === lines.length}
          indeterminate={isPartlySelected}
          readOnly
          tabIndex={-1}
          aria-label={`Select lines ${firstDisplayIndex} to ${lastDisplayIndex}`}
          styles={{ input: { cursor: 'pointer' } }}
        />
      </div>
      {showTimestamps ? (
        <span className={`${classes.timestampWrap} ${classes.runCell} ${classes.runTime}`}>
          {formatTimestamp(first.timestamp)}–{formatTimestamp(last.timestamp)}
        </span>
      ) : null}
      {showSpeakers ? (
        <span className={`${classes.speakerWrap} ${classes.runCell} ${classes.runSpeaker}`}>
          {first.speaker}
        </span>
      ) : null}
      {showRounds ? (
        <span className={`${classes.roundWrap} ${classes.runCell}`}>{getRoundLabel(lines)}</span>
      ) : null}
      <span className={`${classes.runCell} ${classes.runText}`}>
        <span className={classes.runCount}>
          {showSpeakers ? null : `${first.speaker} · `}
          {`Lines ${firstDisplayIndex}–${lastDisplayIndex} · `}
          {isPartlySelected
            ? `${selectedCount} of ${lines.length} selected`
            : `${lines.length} lines`}
        </span>
        <span className={classes.runPreview}>{first.text}</span>
      </span>
      {marksJudging && lines.every((line) => line.roundNumber === JUDGING_ROUND) ? (
        <JudgingMark className={classes.groupBadge} />
      ) : null}
    </div>
  );
}
