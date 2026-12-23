import { beforeEach, describe, expect, it } from 'vitest';
import { useVideoPlayer } from './useVideoPlayer';

describe('useVideoPlayer', () => {
  beforeEach(() => {
    useVideoPlayer.setState({ video: null });
  });

  it('replaces the current video when another is played', () => {
    useVideoPlayer.getState().play({ videoId: 'abcdefghijk', title: 'A vs B' });
    useVideoPlayer.getState().play({ videoId: 'zyxwvutsrqp', title: 'C vs D' });
    expect(useVideoPlayer.getState().video).toEqual({ videoId: 'zyxwvutsrqp', title: 'C vs D' });
  });

  it('clears the video on close', () => {
    useVideoPlayer.getState().play({ videoId: 'abcdefghijk', title: 'A vs B' });
    useVideoPlayer.getState().close();
    expect(useVideoPlayer.getState().video).toBeNull();
  });
});
