import { describe, expect, it } from 'vitest';
import {
  battleNameFromTitle,
  extractYoutubePlaylistId,
  extractYoutubeVideoId,
  youtubePlaylistUrl,
  YOUTUBE_WATCH_URL_PREFIX,
  youtubeCardThumbnailUrl,
  youtubeHdThumbnailUrl,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
} from '../index';

describe('extractYoutubeVideoId', () => {
  it.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://youtube.com/watch?v=dQw4w9WgXcQ&t=10s', 'dQw4w9WgXcQ'],
    ['https://youtu.be/dQw4w9WgXcQ?t=42', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['  dQw4w9WgXcQ  ', 'dQw4w9WgXcQ'],
  ])('reads %s', (input, expected) => {
    expect(extractYoutubeVideoId(input)).toBe(expected);
  });

  it.each(['https://vimeo.com/123', '', '   ', 'not-an-id', null, undefined])(
    'returns null for %s',
    (input) => {
      expect(extractYoutubeVideoId(input)).toBeNull();
    }
  );
});

describe('extractYoutubePlaylistId', () => {
  it.each([
    'https://www.youtube.com/playlist?list=PLabc_DEF-1234567',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc_DEF-1234567&index=6',
    'https://youtu.be/dQw4w9WgXcQ?list=PLabc_DEF-1234567',
    ' PLabc_DEF-1234567 ',
  ])('reads %s', (input) => {
    expect(extractYoutubePlaylistId(input)).toBe('PLabc_DEF-1234567');
  });

  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://example.com/?list=PLabc_DEF-1234567',
    'KALAYAAN 2',
    '',
    null,
  ])('returns null for %s', (input) => {
    expect(extractYoutubePlaylistId(input)).toBeNull();
  });
});

describe('youtube urls', () => {
  it('builds a playlist address', () => {
    expect(youtubePlaylistUrl('PLabc_DEF-1234567')).toBe(
      'https://www.youtube.com/playlist?list=PLabc_DEF-1234567'
    );
  });

  it('builds the watch url', () => {
    expect(youtubeWatchUrl('dQw4w9WgXcQ')).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(YOUTUBE_WATCH_URL_PREFIX).toBe('https://www.youtube.com/watch?v=');
  });

  it('builds the thumbnail url', () => {
    expect(youtubeThumbnailUrl('dQw4w9WgXcQ')).toBe(
      'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
    );
  });

  it('builds the 16:9 card thumbnail url', () => {
    expect(youtubeCardThumbnailUrl('dQw4w9WgXcQ')).toBe(
      'https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg'
    );
    expect(youtubeCardThumbnailUrl(null)).toBeUndefined();
  });

  it('builds the 1280×720 thumbnail url', () => {
    expect(youtubeHdThumbnailUrl('dQw4w9WgXcQ')).toBe(
      'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg'
    );
    expect(youtubeHdThumbnailUrl(null)).toBeUndefined();
  });

  it('gives no thumbnail without an id', () => {
    expect(youtubeThumbnailUrl(null)).toBeUndefined();
    expect(youtubeThumbnailUrl('')).toBeUndefined();
  });
});

describe('battleNameFromTitle', () => {
  it.each([
    ['FlipTop - Shehyee vs Keelan @ Isabuhay 2026 Semifinals', 'Shehyee vs Keelan'],
    ['FlipTop - Poison13 vs Keelan | Isabuhay 2026 Finals', 'Poison13 vs Keelan'],
    ['Motus Battle - SIEGE vs DAVE DENVER | Pedestal 5 Finals', 'SIEGE vs DAVE DENVER'],
    ['Motus Battle - DEN-O vs KENJIE', 'DEN-O vs KENJIE'],
    ['Zaito vs K-Ram', 'Zaito vs K-Ram'],
    ['Loonie vs Abra - Finals', 'Loonie vs Abra - Finals'],
  ])('reads %s', (title, expected) => {
    expect(battleNameFromTitle(title)).toBe(expected);
  });
});
