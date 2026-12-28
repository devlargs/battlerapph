import { useCallback, useEffect, useState } from "react";

const PAGE_SHARE = 0.75;
const EDGE_TOLERANCE = 1;

const NO_OVERFLOW = { overflows: false, atStart: true, atEnd: true };

function measure(row: HTMLElement) {
  const furthest = row.scrollWidth - row.clientWidth;
  return {
    overflows: furthest > EDGE_TOLERANCE,
    atStart: row.scrollLeft <= EDGE_TOLERANCE,
    atEnd: row.scrollLeft >= furthest - EDGE_TOLERANCE,
  };
}

function moveBy(row: HTMLElement, left: number) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  row.scrollBy({ left, behavior: reduceMotion ? "instant" : "smooth" });
}

export function useRowScroller(contentKey: unknown, currentKey: number | null) {
  const [row, rowRef] = useState<HTMLElement | null>(null);
  const [edges, setEdges] = useState(NO_OVERFLOW);

  useEffect(() => {
    if (!row) {
      setEdges(NO_OVERFLOW);
      return;
    }

    const update = () =>
      setEdges((previous) => {
        const next = measure(row);
        const isSame =
          previous.overflows === next.overflows &&
          previous.atStart === next.atStart &&
          previous.atEnd === next.atEnd;
        return isSame ? previous : next;
      });

    update();
    const observer = new ResizeObserver(update);
    observer.observe(row);
    if (row.firstElementChild) observer.observe(row.firstElementChild);
    row.addEventListener("scroll", update, { passive: true });

    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [row, contentKey]);

  useEffect(() => {
    if (!row || currentKey === null) return;
    const current = row.querySelector(`[data-row-key="${currentKey}"]`);
    if (!current) return;

    const rowBox = row.getBoundingClientRect();
    const box = current.getBoundingClientRect();
    if (box.left >= rowBox.left && box.right <= rowBox.right) return;
    moveBy(row, box.left - rowBox.left - (rowBox.width - box.width) / 2);
  }, [row, contentKey, currentKey]);

  const page = useCallback(
    (direction: 1 | -1) => {
      if (row) moveBy(row, direction * row.clientWidth * PAGE_SHARE);
    },
    [row],
  );

  return { rowRef, edges, page };
}
