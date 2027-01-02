import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMultiSound } from '../store/useMultiSound';
import { MultiSoundFormDrawer } from './MultiSoundFormDrawer';

const save = vi.hoisted(() => vi.fn());
vi.mock('@/api/multiSounds', () => ({
  useSaveMultiSound: () => ({ mutate: save, isPending: false }),
}));

const submit = (phrase: string, syllables: string, sounds: string) => {
  const fill = (name: RegExp, value: string) =>
    fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });
  fill(/^Word or phrase/, phrase);
  fill(/^Syllables/, syllables);
  fill(/^Sounds like/, sounds);
  fireEvent.submit(screen.getByRole('button', { name: 'Create Multi Sound' }).closest('form')!);
};

beforeEach(() => {
  save.mockReset();
  useMultiSound.getState().resetMultiSoundStore();
  useMultiSound.getState().setOpenDrawer(true);
  render(<MultiSoundFormDrawer />, {
    wrapper: ({ children }) => <MantineProvider env="test">{children}</MantineProvider>,
  });
});

describe('MultiSoundFormDrawer', () => {
  it('saves a valid entry', () => {
    submit('imagery', 'i-mage-ry', 'i-i-i');
    expect(save.mock.calls[0][0]).toEqual({
      id: undefined,
      input: {
        phrase: 'imagery',
        syllables: ['i', 'mage', 'ry'],
        sounds: ['I', 'I', 'I'],
        note: '',
      },
    });
  });

  it.each([
    ['i-mage-ry', 'I-I', '3 syllables need 3 sounds; there are 2.'],
    ['i-mij-ry', 'I-I-I', 'The syllables do not spell “imagery”.'],
  ])('refuses %s with %s', (syllables, sounds, message) => {
    submit('imagery', syllables, sounds);
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(save).not.toHaveBeenCalled();
  });

  it('says when the phrase already has an entry and stays open', () => {
    const show = vi.spyOn(notifications, 'show').mockReturnValue('');
    save.mockImplementation((_values, { onError }) =>
      onError({
        code: '23505',
        message: 'duplicate key value violates unique constraint "multi_sounds_phrase_key"',
      })
    );
    submit('Blades of chaos', 'blades-of-cha-os', 'E-O-E-O');
    expect(JSON.stringify(show.mock.calls)).toContain('That phrase already has an entry.');
    expect(useMultiSound.getState().openDrawer).toBe(true);
    show.mockRestore();
  });
});
