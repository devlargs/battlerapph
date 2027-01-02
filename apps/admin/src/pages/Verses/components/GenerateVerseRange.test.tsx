import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { Notifications, notifications } from '@mantine/notifications';
import { GenerateVerseError, generateVerseRange } from '@/api/generateVerse';
import { replaceLinesInRange, type EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import { useVerseRanges } from '@/pages/Verses/store/useVerseRanges';
import { GenerateVerseRange } from './GenerateVerseRange';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/api/generateVerse', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/generateVerse')>()),
  generateVerseRange: vi.fn(),
}));

type Generated = Awaited<ReturnType<typeof generateVerseRange>>;

const generated = (...times: number[]): Generated => ({
  verses: times.map((timestamp, index) => ({
    id: index + 1,
    uid: `vln_${timestamp}`,
    timestamp,
    roundNumber: null,
    speaker: 'Unassigned',
    text: `new ${timestamp}`,
  })),
  gaps: [],
});

function Editor() {
  const [lines, setLines] = useState<EditableVerseLine[]>([
    { id: 0, timestamp: 12, roundNumber: 1, speaker: 'Keelan', text: 'first' },
    { id: 1, timestamp: 1076.66, roundNumber: 1, speaker: 'Keelan', text: 'last' },
  ]);
  return (
    <MantineProvider env="test">
      <Notifications />
      <GenerateVerseRange
        battleId="btl_1"
        youtubeId="qTxu9t8edV8"
        emceeAliases={['Poison13', 'Keelan']}
        lines={lines}
        onReplace={(added, range) => {
          const result = replaceLinesInRange(lines, added, range);
          setLines(result.lines);
          return result.removedLineIds.size;
        }}
      />
      <button
        type="button"
        onClick={() => setLines(lines.map((line) => ({ ...line, text: `${line.text}!` })))}
      >
        edit
      </button>
      <ol>
        {lines.map((line) => (
          <li key={line.text}>{line.text}</li>
        ))}
      </ol>
    </MantineProvider>
  );
}

const openForm = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Generate verse range' }));
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = () =>
  act(async () => fireEvent.click(screen.getByRole('button', { name: 'Generate' })));
const texts = () => screen.getAllByRole('listitem').map((item) => item.textContent);

const answerByHand = () => {
  let finish!: (result: Generated) => void;
  vi.mocked(generateVerseRange).mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      })
  );
  return (result: Generated) => act(async () => finish(result));
};

describe('GenerateVerseRange', () => {
  beforeEach(() => {
    useVerseRanges.setState({ jobs: {} });
    notifications.clean();
    vi.mocked(generateVerseRange).mockReset();
  });

  it('replaces the lines in the range, keeping edits made outside it meanwhile', async () => {
    const answer = answerByHand();
    render(<Editor />);
    openForm();
    expect(screen.getByLabelText('Start time')).toHaveValue('17:56');
    expect(screen.getByLabelText('End time')).toHaveValue('');
    expect(screen.getByText(/1 line in this range will be replaced/)).toBeInTheDocument();

    await submit();
    expect(generateVerseRange).toHaveBeenCalledWith(
      'qTxu9t8edV8',
      ['Poison13', 'Keelan'],
      { start: 1076, end: null },
      expect.anything()
    );
    expect(screen.getByRole('button', { name: /Downloading audio/ })).toBeInTheDocument();
    fireEvent.click(screen.getByText('edit'));

    await answer({ ...generated(1080, 1090), gaps: [{ from: 1090, to: 1200 }] });
    expect(await screen.findByText('new 1090')).toBeInTheDocument();
    expect(texts()).toEqual(['first!', 'new 1080', 'new 1090']);
    expect(await screen.findByText('2 lines added, 1 replaced')).toBeInTheDocument();
    expect(screen.getByText(/No lines from 18:10 to 20:00/)).toBeInTheDocument();
  });

  it('checks the times before it starts', async () => {
    render(<Editor />);
    openForm();
    type('Start time', '20:00');
    type('End time', '18:00');
    await submit();
    expect(screen.getByText('The end must be after the start.')).toBeInTheDocument();

    type('End time', '25 min');
    expect(screen.getByText(/Use minutes and seconds/)).toBeInTheDocument();
    await submit();
    expect(generateVerseRange).not.toHaveBeenCalled();

    type('Start time', '1:00');
    type('End time', '2:00');
    await submit();
    expect(vi.mocked(generateVerseRange).mock.calls[0][2]).toEqual({ start: 60, end: 120 });
  });

  it('adds the lines when the editor is opened again', async () => {
    const answer = answerByHand();
    const editor = render(<Editor />);
    openForm();
    type('Start time', '5:00');
    type('End time', '10:00');
    expect(screen.queryByText(/will be replaced/)).not.toBeInTheDocument();
    await submit();
    editor.unmount();
    await answer(generated(500));

    render(<Editor />);
    expect(await screen.findByText('new 500')).toBeInTheDocument();
    expect(texts()).toEqual(['first', 'new 500', 'last']);
    expect(await screen.findByText('1 line added')).toBeInTheDocument();
  });

  it('can be stopped', async () => {
    const answer = answerByHand();
    render(<Editor />);
    openForm();
    await submit();
    fireEvent.click(screen.getByRole('button', { name: /Downloading audio/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Stop' }));

    expect(vi.mocked(generateVerseRange).mock.calls[0][3]?.signal?.aborted).toBe(true);
    await answer(generated(500));
    expect(texts()).toEqual(['first', 'last']);
  });

  it('shows why it failed and keeps the times', async () => {
    vi.mocked(generateVerseRange).mockRejectedValue(
      new GenerateVerseError('downloading', 'Private video')
    );
    render(<Editor />);
    openForm();
    type('Start time', '10:00');
    type('End time', '30:00');
    await submit();
    fireEvent.click(await screen.findByRole('button', { name: 'Verse range failed' }));

    expect(screen.getByText('Private video')).toBeInTheDocument();
    expect(screen.getByLabelText('Start time')).toHaveValue('10:00');
    expect(screen.getByLabelText('End time')).toHaveValue('30:00');
    expect(texts()).toEqual(['first', 'last']);
  });
});
