import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from 'react';
import { getLineIdsInIndexRange } from '@/pages/Verses/lib/blocks-sync-selection';
import { getEdgeScrollStep } from '@/pages/Verses/lib/edge-scroll';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

const CONTROL_SELECTOR = 'input, select, button, a, [data-combobox]';

type UseBlocksSyncDragSelectOptions = {
  listRef: RefObject<HTMLDivElement | null>;
  lines: EditableVerseLine[];
  selectedLineIds: Set<number>;
  /** Index of the line at a height in the scrolled content; null below the last line. */
  getLineIndexAtOffset: (offset: number) => number | null;
  onSelect: (lineIds: Set<number>, anchorLineId: number | null) => void;
};

/**
 * Selects lines by dragging over them. A press only becomes a line drag once
 * the pointer reaches another line, so clicks and highlighting words inside one
 * line keep working.
 */
export function useBlocksSyncDragSelect(options: UseBlocksSyncDragSelectOptions) {
  const optionsRef = useRef(options);
  const stopRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => () => stopRef.current?.(), []);

  const handleMouseDownCapture = useCallback((event: ReactMouseEvent) => {
    const list = optionsRef.current.listRef.current;
    const target = event.target as HTMLElement;
    // Popovers opened from a line bubble here through React without being in the list.
    if (event.button !== 0 || !list?.contains(target)) {
      return;
    }

    const isControl = target.closest(CONTROL_SELECTOR) && !target.closest('[data-line-select]');
    const isScrollbar =
      target === list && event.clientX >= list.getBoundingClientRect().left + list.clientWidth;
    if (isControl || (isScrollbar && list.clientWidth > 0)) {
      return;
    }

    stopRef.current?.();

    const isAdding = event.shiftKey;
    if (!isAdding && !target.closest('[data-line-id]')) {
      optionsRef.current.onSelect(new Set(), null);
    }

    const getIndexAt = (clientY: number) => {
      const rect = list.getBoundingClientRect();
      const visibleY = Math.min(Math.max(clientY, rect.top), rect.bottom - 1);
      return optionsRef.current.getLineIndexAtOffset(visibleY - rect.top + list.scrollTop);
    };

    const textarea = target.closest('textarea');
    const startIndex = getIndexAt(event.clientY);
    const anchorIndex = startIndex ?? optionsRef.current.lines.length - 1;
    let pointerY = event.clientY;
    let isSelecting = false;
    let hasWheeled = false;
    let lastIndex: number | null = null;
    let keptLineIds = new Set<number>();
    let frame = 0;

    const clearTextHighlight = () => {
      if (textarea) {
        textarea.setSelectionRange(textarea.selectionStart, textarea.selectionStart);
        textarea.blur();
      }
    };

    const updateSelection = () => {
      const { lines, selectedLineIds, onSelect } = optionsRef.current;
      const pointedIndex = getIndexAt(pointerY);

      if (!isSelecting) {
        if (pointedIndex === null || pointedIndex === startIndex) {
          return;
        }
        isSelecting = true;
        keptLineIds = isAdding ? selectedLineIds : new Set();
        list.setAttribute('data-selecting-lines', '');
        clearTextHighlight();
      }

      const index = pointedIndex ?? lines.length - 1;
      if (index === lastIndex) {
        return;
      }
      lastIndex = index;
      onSelect(
        new Set([...keptLineIds, ...getLineIdsInIndexRange(lines, anchorIndex, index)]),
        lines[anchorIndex]?.id ?? null
      );
    };

    const scrollAtEdge = () => {
      frame = 0;
      const step = getEdgeScrollStep(pointerY, list.getBoundingClientRect(), isSelecting);
      const before = list.scrollTop;
      if (step !== 0) {
        list.scrollTop = before + step;
      }
      if (list.scrollTop !== before) {
        updateSelection();
        frame = requestAnimationFrame(scrollAtEdge);
      }
    };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      // The button was released where the page could not see it.
      if ((moveEvent.buttons & 1) === 0) {
        stop();
        return;
      }
      pointerY = moveEvent.clientY;
      updateSelection();
      if (frame === 0) {
        frame = requestAnimationFrame(scrollAtEdge);
      }
    };

    const handleWheel = () => {
      hasWheeled = true;
    };

    const handleScroll = () => {
      // Scrolling done by the editor itself must not turn a click into a drag.
      if (isSelecting || hasWheeled) {
        updateSelection();
      }
    };

    const handleMouseUp = (upEvent: MouseEvent) => {
      if (isSelecting) {
        // Keeps the line under the pointer from offering a highlight reference.
        upEvent.stopPropagation();
      }
      stop();
    };

    const stop = () => {
      if (isSelecting) {
        clearTextHighlight();
      }
      cancelAnimationFrame(frame);
      list.removeAttribute('data-selecting-lines');
      list.removeEventListener('wheel', handleWheel);
      list.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp, true);
      window.removeEventListener('blur', stop);
      stopRef.current = null;
    };

    list.addEventListener('wheel', handleWheel, { passive: true });
    list.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, true);
    window.addEventListener('blur', stop);
    stopRef.current = stop;
  }, []);

  /** Whether the mouse is held down on the list. */
  const isPressed = useCallback(() => stopRef.current !== null, []);

  return { handleMouseDownCapture, isPressed };
}
