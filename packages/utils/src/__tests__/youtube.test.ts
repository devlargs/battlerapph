import { describe, expect, it } from 'vitest';
import {
  extractYoutubeVideoId,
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

describe('youtube urls', () => {
  it('builds the watch url', () => {
    expect(youtubeWatchUrl('dQw4w9WgXcQ')).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(YOUTUBE_WATCH_URL_PREFIX).toBe('https://www.youtube.com/watch?v=');
  });

  it('builds the thumbnail url', () => {
    expect(youtubeThumbnailUrl('dQw4w9WgXcQ')).toBe(
      'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
    );
  });

  it('builds the 16:9 card thumbnail url', () => {
    expect(youtubeCardThumbnailUrl('dQw4w9WgXcQ')).toBe(
      'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg'
    );
    expect(youtubeCardThumbnailUrl(null)).toBeUndefined();
  });

  it('builds the 1280×720 thumbnail url', () => {
    expect(youtubeHdThumbnailUrl('dQw4w9WgXcQ')).toBe(
      'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg'
    );
    expect(youtubeHdThumbnailUrl(null)).toBeUndefined();
  });

  it('gives no thumbnail without an id', () => {
    expect(youtubeThumbnailUrl(null)).toBeUndefined();
    expect(youtubeThumbnailUrl('')).toBeUndefined();
  });
});
