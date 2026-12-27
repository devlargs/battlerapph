import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { MdClose, MdDragIndicator } from 'react-icons/md';
import { ActionIcon, Text, Tooltip } from '@mantine/core';
import { useYoutubePlayer, type SubscribeToPlayback } from '@/hooks/useYoutubePlayer';
import classes from './FloatingYoutubePlayer.module.css';

const PLAYER_WIDTH = 320;
const HEADER_HEIGHT = 32;
const VIDEO_HEIGHT = Math.round((PLAYER_WIDTH * 9) / 16);
const PLAYER_HEIGHT = HEADER_HEIGHT + VIDEO_HEIGHT;
const EDGE_MARGIN = 16;

type DockEdge = 'left' | 'right';

type DockedPosition = {
  edge: DockEdge;
  y: number;
};

type DragPosition = {
  x: number;
  y: number;
};

function getDefaultPosition(): DockedPosition {
  if (typeof window === 'undefined') {
    return { edge: 'right', y: 120 };
  }

  return {
    edge: 'right',
    y: Math.max(EDGE_MARGIN, window.innerHeight - PLAYER_HEIGHT - EDGE_MARGIN - 96),
  };
}

function clampY(y: number) {
  const maxY = Math.max(EDGE_MARGIN, window.innerHeight - PLAYER_HEIGHT - EDGE_MARGIN);
  return Math.max(EDGE_MARGIN, Math.min(y, maxY));
}

function snapToEdge(x: number, y: number): DockedPosition {
  const edge: DockEdge = x + PLAYER_WIDTH / 2 < window.innerWidth / 2 ? 'left' : 'right';

  return {
    edge,
    y: clampY(y),
  };
}

type FloatingYoutubePlayerProps = {
  youtubeId: string;
  visible: boolean;
  onReady: (api: {
    seekTo: (seconds: number) => void;
    pause: () => void;
    resume: (seconds: number) => void;
    subscribeToPlayback: SubscribeToPlayback;
  }) => void;
  onHide: () => void;
};

export function FloatingYoutubePlayer({
  youtubeId,
  visible,
  onReady,
  onHide,
}: FloatingYoutubePlayerProps) {
  const { containerId, isReady, seekTo, pause, resume, subscribeToPlayback } =
    useYoutubePlayer(youtubeId);
  const playerRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const [dockedPosition, setDockedPosition] = useState<DockedPosition>(getDefaultPosition);
  const [dragPosition, setDragPosition] = useState<DragPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    onReady({ seekTo, pause, resume, subscribeToPlayback });
  }, [isReady, onReady, seekTo, pause, resume, subscribeToPlayback]);

  const getPlayerStyle = useCallback((): CSSProperties => {
    if (dragPosition) {
      return {
        left: dragPosition.x,
        top: dragPosition.y,
        right: 'auto',
      };
    }

    return {
      top: dockedPosition.y,
      left: dockedPosition.edge === 'left' ? EDGE_MARGIN : 'auto',
      right: dockedPosition.edge === 'right' ? EDGE_MARGIN : 'auto',
    };
  }, [dragPosition, dockedPosition]);

  const handlePointerDown = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }

    const rect = playerRef.current?.getBoundingClientRect();
    if (!rect) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOffsetRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    setDragPosition({
      x: rect.left,
      y: rect.top,
    });
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      setDragPosition({
        x: event.clientX - dragOffsetRef.current.x,
        y: event.clientY - dragOffsetRef.current.y,
      });
    };

    const handlePointerUp = (event: PointerEvent) => {
      const rect = playerRef.current?.getBoundingClientRect();
      if (rect) {
        setDockedPosition(snapToEdge(rect.left, rect.top));
      }

      setDragPosition(null);
      setIsDragging(false);

      if (event.target instanceof Element && event.target.hasPointerCapture(event.pointerId)) {
        event.target.releasePointerCapture(event.pointerId);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging]);

  useEffect(() => {
    const handleResize = () => {
      setDockedPosition((current) => ({
        ...current,
        y: clampY(current.y),
      }));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div
      ref={playerRef}
      className={[
        classes.player,
        isDragging ? classes.playerDragging : '',
        !visible ? classes.playerHidden : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={getPlayerStyle()}
      aria-hidden={!visible}
    >
      <div className={classes.dragHandle} onPointerDown={handlePointerDown}>
        <Text className={classes.dragTitle}>Battle video</Text>
        <div className={classes.dragActions}>
          <Tooltip label="Hide video" withArrow openDelay={400}>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              aria-label="Hide video"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={onHide}
            >
              <MdClose size={16} />
            </ActionIcon>
          </Tooltip>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            aria-hidden
            tabIndex={-1}
            style={{ cursor: 'inherit', pointerEvents: 'none' }}
          >
            <MdDragIndicator size={16} />
          </ActionIcon>
        </div>
      </div>
      <div className={classes.videoWrap}>
        <div id={containerId} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}
