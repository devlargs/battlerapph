import type { McFilter } from '@battlerapph/data';

export type LyricsViewMode = 'synced' | 'plain';

export type LyricsSettings = {
  viewMode: LyricsViewMode;
  mcFilter: McFilter;
  showRhymeHighlights: boolean;
  fontScale: number;
};

export const LYRICS_STORAGE_KEYS = {
  viewMode: 'battlerap-lyrics-view-mode',
  mcFilter: 'battlerap-mc-filter',
  showRhymeHighlights: 'battlerap-show-rhyme-highlights',
  fontScale: 'battlerap-lyrics-size',
} as const satisfies Record<keyof LyricsSettings, string>;

export const DEFAULT_LYRICS_SETTINGS: LyricsSettings = {
  viewMode: 'synced',
  mcFilter: 'all',
  showRhymeHighlights: true,
  fontScale: 100,
};

export const MIN_LYRICS_SIZE = 85;
export const MAX_LYRICS_SIZE = 160;
export const LYRICS_SIZE_STEP = 5;

export function clampFontScale(value: number): number {
  const stepped = Math.round(value / LYRICS_SIZE_STEP) * LYRICS_SIZE_STEP;
  return Math.min(MAX_LYRICS_SIZE, Math.max(MIN_LYRICS_SIZE, stepped));
}

export function clampMcFilter(value: McFilter, artistCount: number): McFilter {
  if (value === 'all') return 'all';
  return value >= 0 && value < artistCount ? value : 'all';
}

function parseJson(raw: string | null | undefined): unknown {
  if (raw == null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function parseStoredSettings(
  raw: Partial<Record<keyof LyricsSettings, string | null>>,
  artistCount: number
): LyricsSettings {
  const viewMode = parseJson(raw.viewMode);
  const mcFilter = parseJson(raw.mcFilter);
  const highlights = parseJson(raw.showRhymeHighlights);
  const size = parseJson(raw.fontScale);
  return {
    viewMode: viewMode === 'plain' || viewMode === 'synced' ? viewMode : DEFAULT_LYRICS_SETTINGS.viewMode,
    mcFilter:
      mcFilter === 'all' || typeof mcFilter === 'number'
        ? clampMcFilter(mcFilter, artistCount)
        : DEFAULT_LYRICS_SETTINGS.mcFilter,
    showRhymeHighlights:
      typeof highlights === 'boolean' ? highlights : DEFAULT_LYRICS_SETTINGS.showRhymeHighlights,
    fontScale:
      typeof size === 'number' && Number.isFinite(size)
        ? clampFontScale(size)
        : DEFAULT_LYRICS_SETTINGS.fontScale,
  };
}

const LINE_SIZES = { active: 26, near: 19, mid: 17, far: 15 } as const;

export function lineFontSize(distance: number, isActive: boolean, fontScale: number): number {
  const base = isActive
    ? LINE_SIZES.active
    : distance === 1
      ? LINE_SIZES.near
      : distance === 2
        ? LINE_SIZES.mid
        : LINE_SIZES.far;
  return Math.round(base * (fontScale / 100));
}

export function plainFontSize(fontScale: number): number {
  return Math.round(16 * (fontScale / 100));
}
