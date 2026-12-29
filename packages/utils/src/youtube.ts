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

export function extractYoutubePlaylistId(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  const fromLink = trimmed.match(/(?:youtube\.com|youtu\.be)\/[^\s#]*[?&]list=([a-zA-Z0-9_-]+)/);
  return fromLink?.[1] ?? trimmed.match(/^(?:PL|UU|FL|OL)[a-zA-Z0-9_-]{10,}$/)?.[0] ?? null;
}

/** The canonical address of a YouTube playlist. */
export function youtubePlaylistUrl(playlistId: string): string {
  return `https://www.youtube.com/playlist?list=${playlistId}`;
}

export function battleNameFromTitle(title: string): string {
  const withoutEvent = title.split(/\||\s@\s/)[0].trim();
  const withoutChannel = withoutEvent.replace(/^[^-–|]+?\s[-–]\s+/, '');
  return /(^|\s)vs\.?(\s|$)/i.test(withoutChannel) ? withoutChannel : withoutEvent;
}

export function youtubeWatchUrl(videoId: string): string {
  return `${YOUTUBE_WATCH_URL_PREFIX}${videoId}`;
}

export function youtubeThumbnailUrl(videoId?: string | null): string | undefined {
  if (!videoId) return undefined;
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function youtubeHdThumbnailUrl(videoId?: string | null): string | undefined {
  if (!videoId) return undefined;
  return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
}

export function youtubeCardThumbnailUrl(videoId?: string | null): string | undefined {
  if (!videoId) return undefined;
  return `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
}
