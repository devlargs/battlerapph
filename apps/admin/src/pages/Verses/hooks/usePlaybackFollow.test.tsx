import { useState } from 'react';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { YoutubePlayback } from '@/hooks/useYoutubePlayer';
import { usePlaybackFollow } from '@/pages/Verses/hooks/usePlaybackFollow';

const lines = [10, 20, 30, 40].map((timestamp, index) => ({ id: index + 1, timestamp }));

const editor = { waiting: false, typing: false, inView: true };
const scrollTo = vi.fn();
let report: (playback: YoutubePlayback) => void = () => {};

const subscribeToPlayback = (callback: typeof report) => {
  report = callback;
  return () => {};
};

const setup = (initial: number[] = []) =>
  renderHook(() => {
    const [selected, setSelected] = useState(new Set(initial));
    const follow = usePlaybackFollow({
      subscribeToPlayback,
      lines,
      selectedLineIds: selected,
      isWaiting: () => editor.waiting,
      isTyping: () => editor.typing,
      isLineInView: () => editor.inView,
      onFollow: (lineId) => setSelected(new Set([lineId])),
      onScrollToLine: scrollTo,
    });
    return {
      ...follow,
      selected: [...selected],
      select: (ids: number[]) => setSelected(new Set(ids)),
    };
  }).result;

const start = (time: number) => act(() => report({ time, isPlaying: true, started: true }));
const play = (time: number) => act(() => report({ time, isPlaying: true, started: false }));
const pause = (time: number) => act(() => report({ time, isPlaying: false, started: false }));

describe('usePlaybackFollow', () => {
  beforeEach(() => {
    Object.assign(editor, { waiting: false, typing: false, inView: true });
    scrollTo.mockReset();
  });

  it('selects and scrolls to each line as it starts, once', () => {
    const view = setup();
    start(5);
    expect(view.current.selected).toEqual([]);
    play(10);
    play(15);
    expect(view.current.selected).toEqual([1]);
    play(20);
    expect(view.current.selected).toEqual([2]);
    expect(scrollTo.mock.calls).toEqual([[0], [1]]);
  });

  it('keeps the last line when paused', () => {
    const view = setup();
    start(20);
    pause(31);
    expect(view.current.selected).toEqual([2]);
  });

  it('takes over a single ticked line when playback starts, but not several', () => {
    const single = setup([4]);
    start(10);
    expect(single.current.selected).toEqual([1]);

    const several = setup([3, 4]);
    start(10);
    play(20);
    expect(several.current.selected).toEqual([3, 4]);
  });

  it("leaves the admin's own tick until it is cleared", () => {
    const view = setup();
    start(10);
    expect(view.current.isFollowedSelection(new Set([1]), 4)).toBe(true);
    act(() => view.current.select([4]));
    play(20);
    expect(view.current.selected).toEqual([4]);
    act(() => view.current.select([]));
    play(21);
    expect(view.current.selected).toEqual([2]);
  });

  it('adds to the selection instead of replacing it when paused', () => {
    const view = setup();
    start(10);
    pause(12);
    expect(view.current.isFollowedSelection(new Set([1]), 2)).toBe(false);
  });

  it('waits while the selection is in use, then catches up', () => {
    const view = setup();
    start(10);
    editor.waiting = true;
    play(20);
    play(30);
    expect(view.current.selected).toEqual([1]);
    editor.waiting = false;
    play(31);
    expect(view.current.selected).toEqual([3]);
    expect(scrollTo).toHaveBeenLastCalledWith(2);
  });

  it('does not scroll while typing, and scrolls once typing ends', () => {
    const view = setup();
    start(10);
    scrollTo.mockReset();
    editor.typing = true;
    play(20);
    expect(view.current.selected).toEqual([2]);
    expect(scrollTo).not.toHaveBeenCalled();
    editor.typing = false;
    play(21);
    expect(scrollTo).toHaveBeenCalledWith(1);
  });

  it('does not pull the list back after scrolling away, until playback starts again', () => {
    setup();
    start(10);
    scrollTo.mockReset();
    editor.inView = false;
    play(20);
    expect(scrollTo).not.toHaveBeenCalled();
    start(21);
    expect(scrollTo).toHaveBeenCalledWith(1);
  });

  it('keeps following a line whose number changed', () => {
    const view = setup();
    start(10);
    act(() => {
      view.current.remapFollowedLine(new Map([[1, 2]]));
      view.current.select([2]);
    });
    play(30);
    expect(view.current.selected).toEqual([3]);
  });
});
