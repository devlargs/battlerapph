import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useYoutubePlayer, type YoutubePlayback } from '@/hooks/useYoutubePlayer';

const PlayerState = { PLAYING: 1, PAUSED: 2, ENDED: 0, BUFFERING: 3 };
const player = {
  time: 0,
  seekTo: vi.fn(),
  playVideo: vi.fn(),
  pauseVideo: vi.fn(),
  getCurrentTime: () => player.time,
  destroy: vi.fn(),
};
let changeState: (state: number) => void;
let api: ReturnType<typeof useYoutubePlayer>;
let reports: YoutubePlayback[];

function Harness() {
  api = useYoutubePlayer('abc123');
  return <div id={api.containerId} />;
}

describe('useYoutubePlayer playback reports', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    player.time = 0;
    reports = [];
    window.YT = {
      Player: vi.fn((_id, { events }) => {
        changeState = (data) => events.onStateChange({ data, target: player });
        queueMicrotask(() => events.onReady({ target: player }));
        return player;
      }) as unknown as NonNullable<Window['YT']>['Player'],
      PlayerState,
    };
    render(<Harness />);
    await act(async () => {});
    api.subscribeToPlayback((playback) => reports.push(playback));
  });

  afterEach(() => {
    vi.useRealTimers();
    delete window.YT;
  });

  it('reports only while playing, and once when it stops', () => {
    vi.advanceTimersByTime(1000);
    expect(reports).toEqual([]);

    changeState(PlayerState.PLAYING);
    player.time = 0.25;
    vi.advanceTimersByTime(250);
    changeState(PlayerState.BUFFERING);
    changeState(PlayerState.PLAYING);
    changeState(PlayerState.PAUSED);
    vi.advanceTimersByTime(1000);

    expect(reports).toEqual([
      { time: 0, isPlaying: true, started: true },
      { time: 0.25, isPlaying: true, started: false },
      { time: 0.25, isPlaying: false, started: false },
    ]);
  });

  it('skips the old position right after a seek and never reports before the target', () => {
    changeState(PlayerState.PLAYING);
    reports.length = 0;

    api.seekTo(114);
    vi.advanceTimersByTime(250);
    expect(reports).toEqual([]);

    player.time = 113.8;
    vi.advanceTimersByTime(250);
    expect(reports).toEqual([{ time: 114, isPlaying: true, started: true }]);
  });

  it('accepts the reported position again when the seek never lands', () => {
    changeState(PlayerState.PLAYING);
    reports.length = 0;

    api.seekTo(9999);
    player.time = 60;
    vi.advanceTimersByTime(3000);
    expect(reports[0]).toEqual({ time: 60, isPlaying: true, started: true });
  });

  it('resumes where it paused, or from the line when the video was moved or ended', () => {
    player.seekTo.mockClear();
    changeState(PlayerState.PLAYING);
    player.time = 12;
    api.pause();
    expect(player.pauseVideo).toHaveBeenCalledTimes(1);
    changeState(PlayerState.PAUSED);

    api.resume(10);
    expect(player.playVideo).toHaveBeenCalled();
    expect(player.seekTo).not.toHaveBeenCalled();

    player.time = 60;
    api.resume(10);
    expect(player.seekTo).toHaveBeenLastCalledWith(10, true);

    changeState(PlayerState.PLAYING);
    changeState(PlayerState.ENDED);
    api.resume(20);
    expect(player.seekTo).toHaveBeenLastCalledWith(20, true);
  });
});
