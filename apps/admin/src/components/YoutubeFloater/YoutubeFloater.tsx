import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { LuX } from 'react-icons/lu';
import { MdDragIndicator } from 'react-icons/md';
import { ActionIcon, Text, Tooltip } from '@mantine/core';
import {
  clampVideoFloaterWidth,
  useVideoFloaterSize,
  VIDEO_FLOATER_EDGE_MARGIN,
  VIDEO_FLOATER_KEY_STEP,
  videoFloaterHeight,
} from './videoFloaterSize';
import classes from './YoutubeFloater.module.css';

type DockEdge = 'left' | 'right';
type DockedPosition = { edge: DockEdge; y: number };
type Point = { x: number; y: number };

type YoutubeFloaterProps = {
  /** Shown in the header and used to name the window. */
  title: string;
  /** Label of the header's close button, e.g. "Close video" or "Hide video". */
  closeLabel: string;
  onClose: () => void;
  /** Kept mounted but out of sight (the player keeps its state). */
  hidden?: boolean;
  /** Extra room kept free below the window when it first opens. */
  bottomOffset?: number;
  zIndex?: number;
  /** The video surface; it fills a 16:9 frame. */
  children: ReactNode;
};

function clampY(y: number, height: number) {
  const maxY = Math.max(
    VIDEO_FLOATER_EDGE_MARGIN,
    window.innerHeight - height - VIDEO_FLOATER_EDGE_MARGIN
  );
  return Math.max(VIDEO_FLOATER_EDGE_MARGIN, Math.min(y, maxY));
}

/**
 * The console's one floating YouTube window: drag by the header to dock it to
 * the left or right edge, resize from the inner bottom corner. Its width is
 * shared by every page and kept in localStorage (`videoFloaterSize.ts`).
 */
export function YoutubeFloater({
  title,
  closeLabel,
  onClose,
  hidden = false,
  bottomOffset = 0,
  zIndex = 300,
  children,
}: YoutubeFloaterProps) {
  const storedWidth = useVideoFloaterSize((state) => state.width);
  const setStoredWidth = useVideoFloaterSize((state) => state.setWidth);
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth);
  const [liveWidth, setLiveWidth] = useState<number | null>(null);
  const width = clampVideoFloaterWidth(liveWidth ?? storedWidth, viewportWidth);
  const height = videoFloaterHeight(width);

  const windowRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef<Point>({ x: 0, y: 0 });
  const resizeStartRef = useRef({ x: 0, width: 0 });
  const [docked, setDocked] = useState<DockedPosition>(() => ({
    edge: 'right',
    y: clampY(window.innerHeight - height - VIDEO_FLOATER_EDGE_MARGIN - bottomOffset, height),
  }));
  const [dragPosition, setDragPosition] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  // Keep the window on screen when it grows or the browser window shrinks.
  useEffect(() => {
    setDocked((current) => {
      const y = clampY(current.y, height);
      return y === current.y ? current : { ...current, y };
    });
  }, [height, viewportWidth]);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleDragStart = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const rect = windowRef.current?.getBoundingClientRect();
    if (!rect) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOffsetRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    setDragPosition({ x: rect.left, y: rect.top });
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (event: PointerEvent) => {
      setDragPosition({
        x: event.clientX - dragOffsetRef.current.x,
        y: event.clientY - dragOffsetRef.current.y,
      });
    };
    const handleUp = () => {
      const rect = windowRef.current?.getBoundingClientRect();
      if (rect) {
        setDocked({
          edge: rect.left + rect.width / 2 < window.innerWidth / 2 ? 'left' : 'right',
          y: clampY(rect.top, rect.height),
        });
      }
      setDragPosition(null);
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isDragging]);

  const handleResizeStart = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      resizeStartRef.current = { x: event.clientX, width };
      setLiveWidth(width);
      setIsResizing(true);
    },
    [width]
  );

  useEffect(() => {
    if (!isResizing) return;
    // The handle sits on the inner corner, so growing moves away from the docked edge.
    const direction = docked.edge === 'right' ? -1 : 1;
    let latest = resizeStartRef.current.width;

    const handleMove = (event: PointerEvent) => {
      const delta = (event.clientX - resizeStartRef.current.x) * direction;
      latest = clampVideoFloaterWidth(resizeStartRef.current.width + delta);
      setLiveWidth(latest);
    };
    const handleUp = () => {
      setStoredWidth(latest);
      setLiveWidth(null);
      setIsResizing(false);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [docked.edge, isResizing, setStoredWidth]);

  const handleResizeKey = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      const step =
        event.key === 'ArrowRight' || event.key === 'ArrowUp'
          ? VIDEO_FLOATER_KEY_STEP
          : event.key === 'ArrowLeft' || event.key === 'ArrowDown'
            ? -VIDEO_FLOATER_KEY_STEP
            : 0;
      if (!step) return;
      event.preventDefault();
      setStoredWidth(clampVideoFloaterWidth(width + step));
    },
    [setStoredWidth, width]
  );

  const style: CSSProperties = dragPosition
    ? { left: dragPosition.x, top: dragPosition.y, right: 'auto', width, zIndex }
    : {
        top: docked.y,
        left: docked.edge === 'left' ? VIDEO_FLOATER_EDGE_MARGIN : 'auto',
        right: docked.edge === 'right' ? VIDEO_FLOATER_EDGE_MARGIN : 'auto',
        width,
        zIndex,
      };

  return (
    <div
      ref={windowRef}
      className={classes.window}
      style={style}
      role="dialog"
      aria-label={title}
      aria-hidden={hidden || undefined}
      data-hidden={hidden || undefined}
      data-busy={isDragging || isResizing || undefined}
      data-dragging={isDragging || undefined}
    >
      <div className={classes.header} onPointerDown={handleDragStart}>
        <Text className={classes.title}>{title}</Text>
        <div className={classes.actions}>
          <Tooltip label={closeLabel} withArrow openDelay={400}>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              aria-label={closeLabel}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={onClose}
            >
              <LuX size={16} />
            </ActionIcon>
          </Tooltip>
          <MdDragIndicator size={16} className={classes.grip} aria-hidden />
        </div>
      </div>
      <div className={classes.video}>{children}</div>
      <button
        type="button"
        className={classes.resize}
        data-edge={docked.edge}
        aria-label="Resize video"
        title="Drag to resize · arrow keys"
        onPointerDown={handleResizeStart}
        onKeyDown={handleResizeKey}
      />
    </div>
  );
}
