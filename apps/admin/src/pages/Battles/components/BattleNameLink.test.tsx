import { beforeEach, describe, expect, it } from 'vitest';
import { useVideoPlayer } from '@/store/useVideoPlayer';
import { fireEvent, render, screen } from '@/test-utils';
import { BattleNameLink } from './BattleNameLink';

describe('BattleNameLink', () => {
  beforeEach(() => {
    useVideoPlayer.setState({ video: null });
  });

  it('links the name to the first readable video without opening a new tab', () => {
    render(
      <BattleNameLink
        name="Badang vs Zaito"
        youtubeVideoUrls={['not a link', 'https://youtu.be/abcdefghijk', 'zyxwvutsrqp']}
        youtubeId="zyxwvutsrqp"
      />
    );
    const link = screen.getByRole('link', { name: 'Badang vs Zaito' });
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=abcdefghijk');
    expect(link).not.toHaveAttribute('target');
  });

  it('plays the video in the floating player, replacing the one already playing', () => {
    render(
      <>
        <BattleNameLink name="Badang vs Zaito" youtubeVideoUrls={['abcdefghijk']} />
        <BattleNameLink name="Rapido vs G-Clown" youtubeVideoUrls={['zyxwvutsrqp']} />
      </>
    );
    fireEvent.click(screen.getByRole('link', { name: 'Badang vs Zaito' }));
    expect(useVideoPlayer.getState().video).toEqual({
      videoId: 'abcdefghijk',
      title: 'Badang vs Zaito',
    });

    fireEvent.click(screen.getByRole('link', { name: 'Rapido vs G-Clown' }));
    expect(useVideoPlayer.getState().video).toEqual({
      videoId: 'zyxwvutsrqp',
      title: 'Rapido vs G-Clown',
    });
  });

  it('leaves modified clicks to the browser', () => {
    render(<BattleNameLink name="Badang vs Zaito" youtubeVideoUrls={['abcdefghijk']} />);
    fireEvent.click(screen.getByRole('link', { name: 'Badang vs Zaito' }), { metaKey: true });
    expect(useVideoPlayer.getState().video).toBeNull();
  });

  it('falls back to the stored video id', () => {
    render(
      <BattleNameLink name="Rapido vs G-Clown" youtubeVideoUrls={[]} youtubeId="abcdefghijk" />
    );
    expect(screen.getByRole('link', { name: 'Rapido vs G-Clown' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=abcdefghijk'
    );
  });

  it('shows plain text when there is no readable video', () => {
    render(<BattleNameLink name="Cloud9 vs Jorer" youtubeVideoUrls={['nope']} youtubeId={null} />);
    expect(screen.getByText('Cloud9 vs Jorer')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
