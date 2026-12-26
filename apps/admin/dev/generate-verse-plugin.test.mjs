import { describe, expect, it } from 'vitest';
import { isYoutubeBlock } from './generate-verse-plugin.mjs';

describe('isYoutubeBlock', () => {
  it.each([
    "ERROR: [youtube] V5Qqcyu06Rs: Sign in to confirm you're not a bot. This helps protect our community.",
    'ERROR: [youtube] V5Qqcyu06Rs: Sign in to confirm you’re not a bot. Use --cookies for the authentication.',
    'WARNING: retrying\nERROR: unable to download video data: HTTP Error 429: Too Many Requests\n',
    "ERROR: [youtube] V5Qqcyu06Rs: Video unavailable. This content isn't available, try again later. The current session has been rate-limited by YouTube for up to an hour.",
  ])('is a block: %s', (stderr) => {
    expect(isYoutubeBlock(stderr)).toBe(true);
  });

  it.each([
    'ERROR: [youtube] V5Qqcyu06Rs: Sign in to confirm your age. This video may be inappropriate for some users.',
    "ERROR: [youtube] V5Qqcyu06Rs: Private video. Sign in if you've been granted access to this video",
    'ERROR: [youtube] V5Qqcyu06Rs: This video is unavailable',
    'WARNING: HTTP Error 429: Too Many Requests\nERROR: [youtube] V5Qqcyu06Rs: Private video.',
    '',
  ])('is about the video: %s', (stderr) => {
    expect(isYoutubeBlock(stderr)).toBe(false);
  });
});
