import { useState, type ReactNode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { RhymeTagsEditor } from '@/pages/Verses/components/RhymeTagsEditor';
import { MultiSoundsProvider } from '@/pages/Verses/context/MultiSoundsContext';
import type { MultiSoundEntry } from '@/pages/Verses/lib/multis';
import { resolveSyllableSpans, type EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';

const api = vi.hoisted(() => ({
  entries: undefined as MultiSoundEntry[] | undefined,
  isError: false,
  remember: vi.fn(),
}));
vi.mock('@/api/multiSounds', () => ({
  useEveryMultiSound: () => ({ data: api.entries, isError: api.isError }),
  rememberMultiSounds: api.remember,
}));

const TEXT = 'Blades of Chaos';
const line = { id: 1, uid: 'u1', timestamp: 0, speaker: 'Alpha', roundNumber: 1, text: TEXT };
const toTag = (phrase: string, sounds?: string): EditableLineRhymeTag => ({
  id: 't1',
  lineId: 1,
  syllables: resolveSyllableSpans(TEXT, phrase.split('-'))!.map((span, index) => ({
    ...span,
    color: 'pink',
    sound: sounds?.[index],
  })),
});

let tags: EditableLineRhymeTag[] = [];
function Harness({ initial = [] }: { initial?: EditableLineRhymeTag[] }) {
  const [value, setValue] = useState(initial);
  tags = value;
  return <RhymeTagsEditor line={line} lines={[line]} tags={value} onChange={setValue} />;
}
const Wrapper = ({ children }: { children: ReactNode }) => (
  <MantineProvider env="test">
    <MultiSoundsProvider>{children}</MultiSoundsProvider>
  </MantineProvider>
);
const open = (initial?: EditableLineRhymeTag[]) =>
  render(<Harness initial={initial} />, { wrapper: Wrapper });

const syllables = () => screen.getByRole('textbox', { name: 'Syllables' });
const sounds = () => screen.getByRole('textbox', { name: /Sounds like/ });
const type = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } });
const submit = (name: string) =>
  act(async () => void fireEvent.submit(screen.getByRole('button', { name }).closest('form')!));
const rememberBox = () => screen.getByRole('checkbox', { name: /^Remember/ });

beforeEach(() => {
  api.entries = [];
  api.isError = false;
  api.remember.mockReset().mockResolvedValue(undefined);
});

describe('editing a saved multi', () => {
  it('fills the form and replaces the multi', async () => {
    open([toTag('Blades-of', 'EO')]);
    fireEvent.click(screen.getByRole('button', { name: 'Edit Blades-of' }));
    expect(syllables()).toHaveValue('Blades-of');
    expect(sounds()).toHaveValue('E-O');

    type(sounds(), 'I-O');
    await submit('Save changes');
    expect(tags).toHaveLength(1);
    expect(tags[0].id).toBe('t1');
    expect(tags[0].syllables.map(({ sound }) => sound)).toEqual(['I', 'O']);
    expect(screen.getByRole('button', { name: 'Save multi' })).toBeInTheDocument();
  });

  it('offers sounds for a multi without them and keeps its colours until a change', async () => {
    open([toTag('Blades-of')]);
    fireEvent.click(screen.getByRole('button', { name: 'Edit Blades-of' }));
    expect(sounds()).toHaveValue('A-O');
    await submit('Save changes');
    expect(tags[0].syllables.map(({ sound, color }) => [sound, color])).toEqual([
      ['A', 'pink'],
      ['O', 'pink'],
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Edit Blades-of' }));
    type(sounds(), 'E-O');
    await submit('Save changes');
    expect(tags[0].syllables.some(({ color }) => color === 'pink')).toBe(false);
  });

  it('leaves the multi alone on Cancel', () => {
    const tag = toTag('Blades-of', 'EO');
    open([tag]);
    fireEvent.click(screen.getByRole('button', { name: 'Edit Blades-of' }));
    type(sounds(), 'I-O');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(tags).toEqual([tag]);
  });
});

describe('sounds from the entries', () => {
  it('offers them for the typed syllables', () => {
    api.entries = [
      { phrase: TEXT, syllables: ['blades', 'of', 'cha', 'os'], sounds: ['E', 'O', 'E', 'O'] },
    ];
    open();
    type(syllables(), 'blades-of-cha-os');
    expect(sounds()).toHaveValue('E-O-E-O');
  });

  it('says so and uses the spelling when they cannot be loaded', () => {
    api.entries = undefined;
    api.isError = true;
    open();
    expect(screen.getByText(/multi sounds could not be loaded/)).toBeInTheDocument();
    type(syllables(), 'cha-os');
    expect(sounds()).toHaveValue('A-O');
  });
});

describe('remembering a correction', () => {
  const correct = () => {
    open();
    type(syllables(), 'blades-of-cha-os');
    type(sounds(), 'E-O-E-O');
  };

  it('is off at first and then stores nothing', async () => {
    correct();
    expect(rememberBox()).not.toBeChecked();
    await submit('Save multi');
    expect(tags).toHaveLength(1);
    expect(api.remember).not.toHaveBeenCalled();
  });

  it('stores one entry per corrected word', async () => {
    correct();
    expect(
      screen.getByRole('checkbox', { name: 'Remember blades (E) and chaos (E-O)' })
    ).toBeInTheDocument();
    fireEvent.click(rememberBox());
    await submit('Save multi');
    expect(api.remember).toHaveBeenCalledWith([
      { phrase: 'blades', syllables: ['blades'], sounds: ['E'] },
      { phrase: 'chaos', syllables: ['cha', 'os'], sounds: ['E', 'O'] },
    ]);
  });

  it('stores the joined words when a syllable runs across them', async () => {
    open();
    type(syllables(), 'bla-des-ofcha-os');
    fireEvent.click(rememberBox());
    await submit('Save multi');
    expect(api.remember).toHaveBeenCalledWith([
      expect.objectContaining({ phrase: 'of chaos', syllables: ['ofcha', 'os'] }),
    ]);
  });

  it('keeps the multi when the entry cannot be stored', async () => {
    const show = vi.spyOn(notifications, 'show').mockReturnValue('');
    api.remember.mockRejectedValue(new Error('offline'));
    correct();
    fireEvent.click(rememberBox());
    await submit('Save multi');
    expect(tags).toHaveLength(1);
    expect(show).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'The correction was not remembered' })
    );
    show.mockRestore();
  });

  it('offers nothing for an uncorrected multi', () => {
    open();
    type(syllables(), 'cha-os');
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});
