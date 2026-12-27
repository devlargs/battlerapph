import { useRef, useState } from 'react';
import classes from './columnResize.module.css';

export const MIN_COLUMN_WIDTH = 48;
/** For a column shown on a resized table that has no width of its own yet. */
const DEFAULT_COLUMN_WIDTH = 160;
const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;

type Widths = Record<string, number>;

const storageName = (storageKey: string) => `admin:table-widths:${storageKey}`;

function readWidths(storageKey: string): Widths | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageName(storageKey)) ?? 'null');
    return parsed && typeof parsed === 'object' ? (parsed as Widths) : null;
  } catch {
    return null;
  }
}

function writeWidths(storageKey: string, widths: Widths | null) {
  try {
    if (widths) {
      localStorage.setItem(storageName(storageKey), JSON.stringify(widths));
    } else {
      localStorage.removeItem(storageName(storageKey));
    }
  } catch {
    // Storage can be full or blocked; the widths then last until reload.
  }
}

interface HandleProps {
  label: string;
  width?: number;
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
  onPointerEnd: (event: React.PointerEvent<HTMLDivElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  onReset: () => void;
}

export function ColumnResizeHandle({
  label,
  width,
  onPointerDown,
  onPointerMove,
  onPointerEnd,
  onKeyDown,
  onReset,
}: HandleProps) {
  return (
    // A focusable separator is the ARIA pattern for a splitter, which is interactive;
    // the lint rules only know the static kind.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${label} column`}
      aria-valuemin={MIN_COLUMN_WIDTH}
      aria-valuenow={width}
      title="Drag to resize. Double-click to reset."
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={classes.handle}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
      onKeyDown={onKeyDown}
      onDoubleClick={onReset}
      onClick={(event) => event.stopPropagation()}
    />
  );
}

/**
 * Column widths an admin can drag, kept per table in localStorage.
 *
 * A table sizes itself automatically until the first resize. That resize
 * measures every header cell and switches the table to fixed layout with one
 * width per column, so only the dragged column changes. While dragging, widths
 * are written straight to the DOM (a 100-row page would stutter if every
 * pointer move re-rendered it) and committed to state on release.
 */
export function useResizableColumns(storageKey: string, keys: string[]) {
  const [state, setState] = useState(() => ({ storageKey, widths: readWidths(storageKey) }));
  if (state.storageKey !== storageKey) {
    setState({ storageKey, widths: readWidths(storageKey) });
  }

  // Widths saved for a different set of columns would lay the table out half-sized.
  const widths =
    state.widths && keys.every((key) => state.widths![key] >= MIN_COLUMN_WIDTH)
      ? state.widths
      : null;

  const tableRef = useRef<HTMLTableElement>(null);
  const cells = useRef(new Map<string, HTMLTableCellElement>());
  const drag = useRef<{ key: string; startX: number; start: Widths; next: Widths | null } | null>(
    null
  );

  const total = (of: Widths) => keys.reduce((sum, key) => sum + of[key], 0);

  const current = (): Widths =>
    widths ??
    Object.fromEntries(
      keys.map((key) => [
        key,
        Math.max(
          MIN_COLUMN_WIDTH,
          Math.round(cells.current.get(key)?.getBoundingClientRect().width ?? 0)
        ),
      ])
    );

  const paint = (next: Widths) => {
    const table = tableRef.current;
    if (!table) {
      return;
    }
    for (const key of keys) {
      const cell = cells.current.get(key);
      if (cell) {
        cell.style.width = `${next[key]}px`;
      }
    }
    table.style.tableLayout = 'fixed';
    table.style.width = `${total(next)}px`;
    table.dataset.resized = 'true';
  };

  const commit = (next: Widths | null) => {
    setState({ storageKey, widths: next });
    writeWidths(storageKey, next);
  };

  /** Call before showing more columns: one without a width would reset the others. */
  const fillWidths = (nextKeys: string[]) => {
    const missing = widths ? nextKeys.filter((key) => !(widths[key] >= MIN_COLUMN_WIDTH)) : [];
    if (missing.length) {
      commit({
        ...widths,
        ...Object.fromEntries(missing.map((key) => [key, DEFAULT_COLUMN_WIDTH])),
      });
    }
  };

  const resized = (start: Widths, key: string, delta: number): Widths => ({
    ...start,
    [key]: Math.max(MIN_COLUMN_WIDTH, start[key] + delta),
  });

  const handleProps = (key: string, label: string): HandleProps => ({
    label,
    width: widths?.[key],
    onPointerDown: (event) => {
      if (event.button !== 0) {
        return;
      }
      // Stops the browser selecting text while the pointer drags across cells.
      event.preventDefault();
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // No capture: the drag still works while the pointer stays on the handle.
      }
      event.currentTarget.dataset.dragging = 'true';
      drag.current = { key, startX: event.clientX, start: current(), next: null };
    },
    onPointerMove: (event) => {
      const active = drag.current;
      if (!active) {
        return;
      }
      const delta = Math.round(event.clientX - active.startX);
      // A plain click must not freeze an automatically sized table.
      if (!delta && !active.next) {
        return;
      }
      active.next = resized(active.start, active.key, delta);
      paint(active.next);
    },
    onPointerEnd: (event) => {
      const active = drag.current;
      if (!active) {
        return;
      }
      drag.current = null;
      delete event.currentTarget.dataset.dragging;
      if (active.next) {
        commit(active.next);
      }
    },
    onKeyDown: (event) => {
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!direction) {
        return;
      }
      event.preventDefault();
      commit(resized(current(), key, direction * (event.shiftKey ? KEY_STEP_LARGE : KEY_STEP)));
    },
    onReset: () => commit(null),
  });

  return {
    fillWidths,
    tableProps: {
      ref: tableRef,
      className: classes.table,
      style: widths ? ({ tableLayout: 'fixed', width: total(widths) } as const) : undefined,
      'data-resized': widths ? true : undefined,
    },
    thProps: (key: string) => ({
      ref: (cell: HTMLTableCellElement | null) => {
        if (cell) {
          cells.current.set(key, cell);
        } else {
          cells.current.delete(key);
        }
      },
      className: classes.th,
      style: widths ? { width: widths[key] } : undefined,
    }),
    handle: (key: string, label: string) => <ColumnResizeHandle {...handleProps(key, label)} />,
  };
}
