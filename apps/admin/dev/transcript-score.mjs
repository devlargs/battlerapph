// Compares a transcript with a battle's corrected lines. Pure: the runs and the
// files are in score-transcription.mjs.

const squash = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Lower-case words without accents and punctuation; each name becomes one word. */
export function toWords(text, names = []) {
  let plain = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’‘`-]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  for (const name of names) {
    const spoken = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    if (spoken.includes(' ')) {
      plain = ` ${plain} `.replaceAll(` ${spoken} `, ` ${squash(name)} `).trim();
    }
  }
  return plain ? plain.split(' ') : [];
}

/** Fewest edits from `expected` to `actual`, and which expected items were matched. */
export function align(expected, actual) {
  const width = actual.length + 1;
  const steps = new Uint8Array((expected.length + 1) * width);
  let previous = Uint32Array.from({ length: width }, (_, index) => index);
  steps.fill(2, 1, width);
  for (let row = 1; row <= expected.length; row += 1) {
    const current = new Uint32Array(width);
    current[0] = row;
    steps[row * width] = 1;
    for (let column = 1; column < width; column += 1) {
      const same = expected[row - 1] === actual[column - 1];
      const swap = previous[column - 1] + (same ? 0 : 1);
      const drop = previous[column] + 1;
      const add = current[column - 1] + 1;
      const best = Math.min(swap, drop, add);
      current[column] = best;
      steps[row * width + column] = best === swap ? 0 : best === drop ? 1 : 2;
    }
    previous = current;
  }
  const matched = [];
  let row = expected.length;
  let column = actual.length;
  while (row > 0 || column > 0) {
    const step = steps[row * width + column];
    if (step === 0) {
      row -= 1;
      column -= 1;
      if (expected[row] === actual[column]) {
        matched.push(expected[row]);
      }
    } else if (step === 1) {
      row -= 1;
    } else {
      column -= 1;
    }
  }
  return { edits: previous[width - 1], matched };
}

/**
 * The stretches of the video whose lines are in one of `rounds`: from the first
 * such line to the next line outside them. Other lines were never corrected.
 */
export function scoredWindows(lines, rounds) {
  const windows = [];
  let open = null;
  for (const line of lines) {
    if (rounds.includes(line.roundNumber)) {
      open ??= { from: line.timestamp, to: Infinity, lines: [] };
      open.lines.push(line);
    } else if (open) {
      open.to = line.timestamp;
      windows.push(open);
      open = null;
    }
  }
  return open ? [...windows, open] : windows;
}

/** A line can start a little early in one transcript and late in the other. */
const EARLY_SECONDS = 0.5;

export function scoreTranscript({ windows, lines, names }) {
  const keys = new Set(names.map(squash));
  const total = { words: 0, wordEdits: 0, names: 0, namesRight: 0, namesExtra: 0 };
  for (const window of windows) {
    const heard = lines.filter(
      ({ timestamp }) =>
        timestamp >= window.from - EARLY_SECONDS && timestamp < window.to - EARLY_SECONDS
    );
    const wordsOf = (list) => toWords(list.map(({ text }) => text).join(' '), names);
    const expected = wordsOf(window.lines);
    const actual = wordsOf(heard);
    const { edits, matched } = align(expected, actual);
    const count = (words) => words.filter((word) => keys.has(word)).length;
    total.words += expected.length;
    total.wordEdits += edits;
    total.names += count(expected);
    total.namesRight += count(matched);
    total.namesExtra += count(actual) - count(matched);
  }
  return { ...total, wordErrorRate: total.words ? total.wordEdits / total.words : 0 };
}

/** Segments that say the same as the one before: Whisper stuck on a line. */
export const countRepeats = (segments) =>
  segments.filter(
    ({ text }, index) =>
      index > 0 && squash(text) !== '' && squash(text) === squash(segments[index - 1].text)
  ).length;
