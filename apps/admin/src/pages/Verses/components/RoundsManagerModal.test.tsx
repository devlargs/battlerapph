import { useState } from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { render } from '@/test-utils';
import { RoundsManagerModal } from './RoundsManagerModal';

function Harness() {
  const [extraRounds, setExtraRounds] = useState<number[]>([]);
  const [removedRounds, setRemovedRounds] = useState<number[]>([]);

  return (
    <RoundsManagerModal
      opened
      onClose={() => {}}
      extraRounds={extraRounds}
      removedRounds={removedRounds}
      lines={[{ id: 1, timestamp: 0, roundNumber: 0, speaker: 'Host', text: 'Welcome' }]}
      verseGroups={[]}
      onExtraRoundsChange={setExtraRounds}
      onRemovedRoundsChange={setRemovedRounds}
    />
  );
}

const listed = () =>
  screen
    .getAllByRole('button', { name: /^Remove / })
    .map((button) => button.getAttribute('aria-label')?.replace('Remove ', ''));

describe('RoundsManagerModal', () => {
  it('lists sections in running order and adds a removed one back by name', async () => {
    render(<Harness />);
    const all = [
      'Intro',
      'Round 1',
      'Round 2',
      'Round 3',
      'Round 4',
      'Round 5',
      'Judging',
      'Results',
    ];
    expect(await screen.findByRole('button', { name: 'Remove Intro' })).toBeDisabled();
    expect(listed()).toEqual(all);

    fireEvent.click(screen.getByRole('button', { name: 'Remove Judging' }));
    expect(listed()).not.toContain('Judging');

    fireEvent.change(screen.getByLabelText('Add round'), { target: { value: 'judging' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(listed()).toEqual(all);
  });
});
