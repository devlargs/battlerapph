import type { ReactNode } from 'react';
import { bracketColumns, roundName, type BracketColumn } from '@battlerapph/utils';
import classes from './BracketBoard.module.css';

interface BracketBoardProps {
  size: number;
  matchHeight: number;
  renderMatch: (round: number, position: number) => ReactNode;
}

type Direction = 'left' | 'right';

const GAP = 16;

const cx = (...names: (string | false)[]) => names.filter(Boolean).join(' ');

function Line({
  kind,
  end,
  part,
}: {
  kind: 'horizontal' | 'vertical';
  end: boolean;
  part?: 'upper' | 'lower';
}) {
  return (
    <span
      aria-hidden
      className={cx(
        classes.line,
        classes[kind],
        end ? classes.atEnd : classes.atStart,
        part === 'upper' && classes.upper,
        part === 'lower' && classes.lower
      )}
    />
  );
}

interface SlotLines {
  incoming: Direction[];
  outgoing: Direction | null;
  pair: 'upper' | 'lower' | null;
}

function Slot({ lines, children }: { lines: SlotLines; children: ReactNode }) {
  const outEnd = lines.outgoing === 'left';
  return (
    <div className={classes.slot}>
      {lines.incoming.map((direction) => (
        <Line key={direction} kind="horizontal" end={direction === 'right'} />
      ))}
      {lines.outgoing && <Line kind="horizontal" end={outEnd} />}
      {lines.outgoing && lines.pair && <Line kind="vertical" end={outEnd} part={lines.pair} />}
      {children}
    </div>
  );
}

export function BracketBoard({ size, matchHeight, renderMatch }: BracketBoardProps) {
  const columns = bracketColumns(size);
  const bodyHeight = Math.max(1, size / 4) * (matchHeight + GAP);

  const column = ({ round, positions }: BracketColumn, direction: Direction, isLast: boolean) => (
    <div key={round} className={classes.column}>
      <div className={classes.roundName}>{roundName(round, size)}</div>
      <div className={classes.body} style={{ height: bodyHeight }}>
        {positions.map((position, index) => (
          <Slot
            key={position}
            lines={{
              incoming: round > 1 ? [direction === 'left' ? 'left' : 'right'] : [],
              outgoing: direction === 'left' ? 'left' : 'right',
              pair: isLast ? null : index % 2 === 0 ? 'upper' : 'lower',
            }}
          >
            {renderMatch(round, position)}
          </Slot>
        ))}
      </div>
    </div>
  );

  const half = (direction: Direction) => {
    const sideColumns = direction === 'left' ? columns.left : columns.right;
    return (
      <div className={classes.half}>
        <div className={classes.halfLabel}>
          {direction === 'left' ? 'Left bracket' : 'Right bracket'}
        </div>
        <div className={cx(classes.columns, direction === 'right' && classes.right)}>
          {sideColumns.map((item, index) =>
            column(item, direction, index === sideColumns.length - 1)
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={classes.board} data-testid="bracket-board">
      {half('left')}
      <div className={classes.half}>
        <div className={classes.halfLabel}>Championship</div>
        <div className={classes.column}>
          <div className={classes.roundName}>{roundName(columns.final, size)}</div>
          <div className={classes.body} style={{ height: bodyHeight }}>
            <Slot lines={{ incoming: ['left', 'right'], outgoing: null, pair: null }}>
              {renderMatch(columns.final, 1)}
            </Slot>
          </div>
        </div>
      </div>
      {half('right')}
    </div>
  );
}
