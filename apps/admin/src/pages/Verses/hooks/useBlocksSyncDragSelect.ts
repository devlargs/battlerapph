import { useCallback, useEffect, useState, type MouseEvent as ReactMouseEvent } from 'react';

const BLOCK_ROW_SELECTOR = '.blocks-sync-line-row';

type DragPoint = { x: number; y: number };

type UseBlocksSyncDragSelectOptions = {
  onSelectedLineIdsChange: (updater: (prev: Set<number>) => Set<number>) => void;
};

export function useBlocksSyncDragSelect({
  onSelectedLineIdsChange,
}: UseBlocksSyncDragSelectOptions) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<DragPoint | null>(null);
  const [dragEnd, setDragEnd] = useState<DragPoint | null>(null);

  useEffect(() => {
    if (!isDragging || !dragStart) {
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      setDragEnd({ x: event.clientX, y: event.clientY });

      const startX = Math.min(dragStart.x, event.clientX);
      const endX = Math.max(dragStart.x, event.clientX);
      const startY = Math.min(dragStart.y, event.clientY);
      const endY = Math.max(dragStart.y, event.clientY);

      const idsInRect: number[] = [];

      document.querySelectorAll(BLOCK_ROW_SELECTOR).forEach((element) => {
        const rect = element.getBoundingClientRect();
        const overlapX = Math.max(0, Math.min(endX, rect.right) - Math.max(startX, rect.left));
        const overlapY = Math.max(0, Math.min(endY, rect.bottom) - Math.max(startY, rect.top));

        if (overlapX > 0 && overlapY > 0) {
          const id = Number(element.getAttribute('data-line-id'));
          if (Number.isFinite(id)) {
            idsInRect.push(id);
          }
        }
      });

      onSelectedLineIdsChange((prev) =>
        event.shiftKey ? new Set([...prev, ...idsInRect]) : new Set(idsInRect),
      );
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setDragStart(null);
      setDragEnd(null);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, onSelectedLineIdsChange]);

  const handleMouseDown = useCallback(
    (event: ReactMouseEvent) => {
      if (event.button !== 0) {
        return;
      }

      const target = event.target as HTMLElement;
      if (
        target.closest('input') ||
        target.closest('select') ||
        target.closest('button') ||
        target.closest('textarea') ||
        target.closest('a') ||
        target.closest('[data-combobox]')
      ) {
        return;
      }

      if (!event.shiftKey && !target.closest(BLOCK_ROW_SELECTOR)) {
        onSelectedLineIdsChange(() => new Set());
      }

      setIsDragging(true);
      setDragStart({ x: event.clientX, y: event.clientY });
      setDragEnd({ x: event.clientX, y: event.clientY });
    },
    [onSelectedLineIdsChange],
  );

  return {
    isDragging,
    dragStart,
    dragEnd,
    handleMouseDown,
  };
}
