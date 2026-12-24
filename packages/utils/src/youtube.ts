export const YOUTUBE_WATCH_URL_PREFIX = 'https://www.youtube.com/watch?v=';

const YOUTUBE_ID_PATTERNS = [
  /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  /^([a-zA-Z0-9_-]{11})$/,
];

export function extractYoutubeVideoId(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;

  for (const pattern of YOUTUBE_ID_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }

  return null;
}

export function youtubeWatchUrl(videoId: string): string {
  return `${YOUTUBE_WATCH_URL_PREFIX}${videoId}`;
}

export function youtubeThumbnailUrl(videoId?: string | null): string | undefined {
  if (!videoId) return undefined;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

export function youtubeHdThumbnailUrl(videoId?: string | null): string | undefined {
  if (!videoId) return undefined;
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

export function youtubeCardThumbnailUrl(videoId?: string | null): string | undefined {
  if (!videoId) return undefined;
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}
