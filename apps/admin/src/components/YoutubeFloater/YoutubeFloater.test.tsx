import { act } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import {
  useVideoFloaterSize,
  VIDEO_FLOATER_DEFAULT_WIDTH,
  VIDEO_FLOATER_KEY_STEP,
  VIDEO_FLOATER_MAX_WIDTH,
  VIDEO_FLOATER_MIN_WIDTH,
  VIDEO_FLOATER_STORAGE_KEY,
} from './videoFloaterSize';
import { YoutubeFloater } from './YoutubeFloater';

function renderFloater(onClose = vi.fn()) {
  render(
    <YoutubeFloater title="A vs B" closeLabel="Close video" onClose={onClose}>
      <div />
    </YoutubeFloater>
  );
  return onClose;
}

describe('YoutubeFloater', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useVideoFloaterSize.setState({ width: VIDEO_FLOATER_DEFAULT_WIDTH });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1440 });
  });

  it('opens at the shared width and closes', () => {
    const onClose = renderFloater();
    expect(screen.getByRole('dialog', { name: 'A vs B' })).toHaveStyle({
      width: `${VIDEO_FLOATER_DEFAULT_WIDTH}px`,
    });
    fireEvent.click(screen.getByLabelText('Close video'));
    expect(onClose).toHaveBeenCalled();
  });

  it('resizes with the arrow keys and remembers the width', () => {
    renderFloater();
    fireEvent.keyDown(screen.getByLabelText('Resize video'), { key: 'ArrowUp' });
    const grown = VIDEO_FLOATER_DEFAULT_WIDTH + VIDEO_FLOATER_KEY_STEP;
    expect(screen.getByRole('dialog')).toHaveStyle({ width: `${grown}px` });
    expect(window.localStorage.getItem(VIDEO_FLOATER_STORAGE_KEY)).toBe(String(grown));

    fireEvent.keyDown(screen.getByLabelText('Resize video'), { key: 'ArrowDown' });
    expect(screen.getByRole('dialog')).toHaveStyle({
      width: `${VIDEO_FLOATER_DEFAULT_WIDTH}px`,
    });
  });

  it('keeps the width within the limits', () => {
    act(() => useVideoFloaterSize.getState().setWidth(10));
    expect(useVideoFloaterSize.getState().width).toBe(VIDEO_FLOATER_MIN_WIDTH);
    act(() => useVideoFloaterSize.getState().setWidth(5000));
    expect(useVideoFloaterSize.getState().width).toBe(VIDEO_FLOATER_MAX_WIDTH);
  });

  it('draws a stored width the screen cannot fit at the largest allowed, without forgetting it', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 500 });
    act(() => useVideoFloaterSize.getState().setWidth(800));
    renderFloater();
    expect(screen.getByRole('dialog')).toHaveStyle({ width: '468px' });
    expect(useVideoFloaterSize.getState().width).toBe(800);
  });
});
