import { create } from 'zustand';

export const VIDEO_FLOATER_STORAGE_KEY = 'admin:video-player-width';
export const VIDEO_FLOATER_DEFAULT_WIDTH = 360;
export const VIDEO_FLOATER_MIN_WIDTH = 240;
export const VIDEO_FLOATER_MAX_WIDTH = 960;
export const VIDEO_FLOATER_EDGE_MARGIN = 16;
export const VIDEO_FLOATER_HEADER_HEIGHT = 32;
export const VIDEO_FLOATER_KEY_STEP = 32;

function readStoredWidth(): number {
  try {
    const stored = Number(window.localStorage.getItem(VIDEO_FLOATER_STORAGE_KEY));
    return Number.isFinite(stored) && stored > 0 ? stored : VIDEO_FLOATER_DEFAULT_WIDTH;
  } catch {
    return VIDEO_FLOATER_DEFAULT_WIDTH;
  }
}

/** The largest width the current screen allows. */
export function maxVideoFloaterWidth(viewportWidth = window.innerWidth): number {
  return Math.max(
    VIDEO_FLOATER_MIN_WIDTH,
    Math.min(VIDEO_FLOATER_MAX_WIDTH, viewportWidth - VIDEO_FLOATER_EDGE_MARGIN * 2)
  );
}

export function clampVideoFloaterWidth(width: number, viewportWidth = window.innerWidth): number {
  return Math.round(
    Math.max(VIDEO_FLOATER_MIN_WIDTH, Math.min(width, maxVideoFloaterWidth(viewportWidth)))
  );
}

export function videoFloaterHeight(width: number): number {
  return VIDEO_FLOATER_HEADER_HEIGHT + Math.round((width * 9) / 16);
}

type VideoFloaterSizeState = {
  /** The admin's chosen width; drawn clamped to the screen, never stored clamped by it. */
  width: number;
  setWidth: (width: number) => void;
};

/** Shared by every floating video window, so a resize carries to every page. */
export const useVideoFloaterSize = create<VideoFloaterSizeState>((set) => ({
  width: readStoredWidth(),
  setWidth: (width) => {
    const next = Math.round(
      Math.max(VIDEO_FLOATER_MIN_WIDTH, Math.min(width, VIDEO_FLOATER_MAX_WIDTH))
    );
    try {
      window.localStorage.setItem(VIDEO_FLOATER_STORAGE_KEY, String(next));
    } catch {
      // Storage full or blocked: keep the size for this tab only.
    }
    set({ width: next });
  },
}));
