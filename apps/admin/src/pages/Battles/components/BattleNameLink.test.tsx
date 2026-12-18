import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test-utils';
import { BattleNameLink } from './BattleNameLink';

describe('BattleNameLink', () => {
  it('links the name to the first readable video in a new tab', () => {
    render(
      <BattleNameLink
        name="Badang vs Zaito"
        youtubeVideoUrls={['not a link', 'https://youtu.be/abcdefghijk', 'zyxwvutsrqp']}
        youtubeId="zyxwvutsrqp"
      />
    );
    const link = screen.getByRole('link', { name: 'Badang vs Zaito' });
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=abcdefghijk');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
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
