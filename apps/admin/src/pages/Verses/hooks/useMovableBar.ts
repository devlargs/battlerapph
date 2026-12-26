import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';

const EDGE_MARGIN = 16;
const KEYBOARD_STEP = 16;

type Offset = { x: number; y: number };

const HOME: Offset = { x: 0, y: 0 };

const ARROW_DIRECTIONS: Record<string, Offset> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/** Keeps the bar, which rests at the bottom centre of its container, inside that container. */
function clampOffset(offset: Offset, bar: HTMLElement | null): Offset {
  const container = bar?.offsetParent;
  if (!bar || !container) {
    return offset;
  }
  const maxX = Math.max(0, (container.clientWidth - bar.offsetWidth) / 2 - EDGE_MARGIN);
  const maxUp = Math.max(0, container.clientHeight - bar.offsetHeight - 2 * EDGE_MARGIN);
  return { x: clamp(offset.x, -maxX, maxX), y: clamp(offset.y, -maxUp, 0) };
}

/**
 * Lets a bar at the bottom centre of its positioned container be moved by a handle. The place
 * is kept while the bar is not shown, so it comes back where it was put.
 */
export function useMovableBar(barRef: RefObject<HTMLElement | null>, isShown: boolean) {
  const [offset, setOffset] = useState(HOME);
  const grabRef = useRef<Offset | null>(null);

  const moveTo = useCallback(
    (getNext: (current: Offset) => Offset) =>
      setOffset((current) => {
        const next = clampOffset(getNext(current), barRef.current);
        return next.x === current.x && next.y === current.y ? current : next;
      }),
    [barRef]
  );

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!isShown || !bar) {
      return undefined;
    }
    const keepInside = () => moveTo((current) => current);
    keepInside();
    const observer = new ResizeObserver(keepInside);
    observer.observe(bar);
    if (bar.offsetParent) {
      observer.observe(bar.offsetParent);
    }
    return () => {
      observer.disconnect();
      grabRef.current = null;
    };
  }, [barRef, isShown, moveTo]);

  const release = () => {
    grabRef.current = null;
  };

  return {
    transform: `translate(calc(-50% + ${offset.x}px), ${offset.y}px)`,
    handleProps: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0) {
          return;
        }
        event.currentTarget.setPointerCapture(event.pointerId);
        grabRef.current = { x: event.clientX - offset.x, y: event.clientY - offset.y };
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const grab = grabRef.current;
        if (grab) {
          const next = { x: event.clientX - grab.x, y: event.clientY - grab.y };
          moveTo(() => next);
        }
      },
      onPointerUp: release,
      onLostPointerCapture: release,
      onDoubleClick: () => setOffset(HOME),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const direction = ARROW_DIRECTIONS[event.key];
        if (direction) {
          event.preventDefault();
          moveTo((current) => ({
            x: current.x + direction.x * KEYBOARD_STEP,
            y: current.y + direction.y * KEYBOARD_STEP,
          }));
        } else if (event.key === 'Home') {
          event.preventDefault();
          setOffset(HOME);
        }
      },
    },
  };
}
