import { act } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useVideoPlayer } from '@/store/useVideoPlayer';
import { fireEvent, render, screen } from '@/test-utils';
import { FloatingVideoPlayer } from './FloatingVideoPlayer';

describe('FloatingVideoPlayer', () => {
  beforeEach(() => {
    useVideoPlayer.setState({ video: null });
  });

  it('renders nothing without a video', () => {
    render(<FloatingVideoPlayer />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('embeds the current video and switches to the next one', () => {
    useVideoPlayer.getState().play({ videoId: 'abcdefghijk', title: 'A vs B' });
    render(<FloatingVideoPlayer />);
    expect(screen.getByTitle('A vs B')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/abcdefghijk?autoplay=1'
    );

    act(() => useVideoPlayer.getState().play({ videoId: 'zyxwvutsrqp', title: 'C vs D' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByTitle('C vs D')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/zyxwvutsrqp?autoplay=1'
    );
  });

  it('closes', () => {
    useVideoPlayer.getState().play({ videoId: 'abcdefghijk', title: 'A vs B' });
    render(<FloatingVideoPlayer />);
    fireEvent.click(screen.getByLabelText('Close video'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
