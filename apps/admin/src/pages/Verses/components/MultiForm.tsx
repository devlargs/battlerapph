import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Checkbox, Group, Stack, Text, TextInput, UnstyledButton } from '@mantine/core';
import { MultiSoundsNotice } from '@/pages/Verses/components/MultiSoundsNotice';
import { useMultiSounds } from '@/pages/Verses/context/MultiSoundsContext';
import { hasMultiAt } from '@/pages/Verses/lib/find-multis';
import {
  colorMulti,
  getCorrections,
  getOtherMultis,
  getSoundsProblem,
  guessSound,
  parseSounds,
  readSyllables,
  soundOf,
  toHyphenPhrase,
  type SoundedSyllable,
} from '@/pages/Verses/lib/multis';
import {
  createRhymeTagId,
  getRhymeColorHex,
  parseHyphenPhrase,
  resolveSyllableSpans,
  RHYME_COLORS,
  type EditableLineRhymeTag,
  type RhymeColorId,
  type SyllableSpan,
} from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import classes from './MultiForm.module.css';

type MultiFormProps = {
  line: EditableVerseLine;
  lines: EditableVerseLine[];
  /** Every multi of the battle: the new one takes the colours of those it rhymes with. */
  tags: EditableLineRhymeTag[];
  /** The part of the line that was highlighted; the syllables start from it. */
  highlight?: { start: number; end: number };
  /** The multi to edit; leave it out of `tags`. */
  initial?: EditableLineRhymeTag;
  /** Multis this one may not replace. */
  keptTags?: EditableLineRhymeTag[];
  submitLabel?: string;
  onSave: (tag: EditableLineRhymeTag, options: { hasPickedColors: boolean }) => void;
  onCancel?: () => void;
};

function findSpans(
  text: string,
  parts: string[],
  highlight: { start: number; end: number } | undefined
) {
  const inHighlight =
    highlight && resolveSyllableSpans(text.slice(highlight.start, highlight.end), parts);
  return (
    inHighlight?.map((span) => ({
      ...span,
      start: span.start + highlight!.start,
      end: span.end + highlight!.start,
    })) ?? resolveSyllableSpans(text, parts)
  );
}

/** The sounds offered for the typed syllables: as the line is read, else by their spelling. */
function offerSounds(parts: string[], spans: SyllableSpan[] | null, read: SoundedSyllable[]) {
  return parts.map((part, index) => {
    const span = spans?.[index];
    const known = read.find(({ start, end }) => start === span?.start && end === span?.end);
    return known?.sound ?? guessSound(part);
  });
}

function getProblem(parts: string[], isInLine: boolean, isTaken: boolean, sounds: string[]) {
  if (parts.length === 0) {
    return null;
  }
  if (!isInLine) {
    return { field: 'syllables', message: 'The line does not have these syllables in this order.' };
  }
  if (isTaken) {
    return { field: 'syllables', message: 'The line already has a multi on these syllables.' };
  }
  const message = getSoundsProblem(parts.length, sounds);
  return message ? { field: 'sounds', message } : null;
}

export function MultiForm({
  line,
  lines,
  tags,
  highlight,
  initial,
  keptTags,
  submitLabel = 'Save multi',
  onSave,
  onCancel,
}: MultiFormProps) {
  const { book, remember } = useMultiSounds();
  const syllablesRef = useRef<HTMLInputElement>(null);
  const startsFilled = highlight !== undefined || initial !== undefined;
  const from = highlight?.start ?? initial?.syllables[0]?.start;
  const to = highlight?.end ?? initial?.syllables.at(-1)?.end;
  // Where the syllables are looked for first.
  const area = useMemo(
    () => (from === undefined || to === undefined ? undefined : { start: from, end: to }),
    [from, to]
  );
  const read = useMemo(() => {
    if (!highlight) {
      return readSyllables(line.text, book);
    }
    return readSyllables(line.text.slice(highlight.start, highlight.end), book).map((item) => ({
      ...item,
      start: item.start + highlight.start,
      end: item.end + highlight.start,
    }));
  }, [book, highlight, line.text]);

  // After highlighting, Enter saves the multi as it was guessed.
  useEffect(() => {
    if (startsFilled) {
      syllablesRef.current?.focus({ preventScroll: true });
    }
  }, [startsFilled]);

  const [phrase, setPhrase] = useState(() =>
    initial || highlight ? toHyphenPhrase(initial?.syllables ?? read) : ''
  );
  // Null while the sounds are still the ones guessed from the syllables.
  const [typedSounds, setTypedSounds] = useState<string | null>(() => {
    if (!initial) {
      return null;
    }
    const sounds = initial.syllables.map(soundOf).join('-');
    const offered = offerSounds(
      initial.syllables.map((syllable) => syllable.word),
      initial.syllables,
      read
    );
    return sounds === offered.join('-') ? null : sounds;
  });
  const [keepsColors, setKeepsColors] = useState(initial !== undefined);
  const [isRemembering, setRemembering] = useState(false);
  const [pickedColors, setPickedColors] = useState<Record<number, RhymeColorId>>({});
  const [pickingIndex, setPickingIndex] = useState<number | null>(null);

  const parts = useMemo(() => parseHyphenPhrase(phrase), [phrase]);
  const spans = useMemo(() => findSpans(line.text, parts, area), [area, line.text, parts]);
  const soundsText = typedSounds ?? offerSounds(parts, spans, read).join('-');
  const sounds = useMemo(() => parseSounds(soundsText), [soundsText]);
  const isTaken = Boolean(spans && keptTags && hasMultiAt(keptTags, line.id, spans));
  const problem = getProblem(parts, spans !== null, isTaken, sounds);

  const multi = useMemo(() => {
    if (!spans || problem) {
      return null;
    }
    const { colors, match } = colorMulti(
      sounds,
      line.id,
      getOtherMultis(tags, line.id, spans),
      lines
    );
    return {
      match,
      syllables: spans.map((span, index) => ({
        ...span,
        sound: sounds[index]!,
        color:
          pickedColors[index] ??
          (keepsColors ? initial?.syllables[index]?.color : undefined) ??
          colors[index]!,
      })),
    };
  }, [initial, keepsColors, line.id, lines, pickedColors, problem, sounds, spans, tags]);

  const corrections = useMemo(
    () => (multi ? getCorrections(line.text, multi.syllables, book) : []),
    [book, line.text, multi]
  );

  const forgetPickedColors = () => {
    setPickedColors({});
    setKeepsColors(false);
    setPickingIndex(null);
  };

  const matchedTag = multi?.match?.tag;
  const picking = pickingIndex === null ? undefined : multi?.syllables[pickingIndex];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!multi) {
          return;
        }
        if (isRemembering && corrections.length > 0) {
          void remember(corrections);
        }
        onSave(
          {
            id: initial?.id ?? createRhymeTagId(),
            lineId: line.id,
            syllables: multi.syllables,
          },
          { hasPickedColors: Object.keys(pickedColors).length > 0 }
        );
        setRemembering(false);
        setPhrase('');
        setTypedSounds(null);
        forgetPickedColors();
      }}
    >
      <Stack gap="sm">
        <MultiSoundsNotice />
        <TextInput
          ref={syllablesRef}
          size="xs"
          label="Syllables"
          placeholder="daw-tong-kee-lan"
          value={phrase}
          error={problem?.field === 'syllables' ? problem.message : undefined}
          onChange={(event) => {
            setPhrase(event.currentTarget.value);
            forgetPickedColors();
          }}
        />
        <TextInput
          size="xs"
          label="Sounds like"
          description="One vowel per syllable. E and I rhyme, and so do O and U."
          placeholder="A-O-I-A"
          value={soundsText}
          error={problem?.field === 'sounds' ? problem.message : undefined}
          classNames={{ input: classes.sounds }}
          onChange={(event) => {
            setTypedSounds(event.currentTarget.value);
            forgetPickedColors();
          }}
        />

        {multi ? (
          <Stack gap={6}>
            <div className={classes.preview}>
              {multi.syllables.map((syllable, index) => (
                <UnstyledButton
                  key={syllable.start}
                  className={classes.syllable}
                  data-multi-color={syllable.color}
                  aria-label={`${syllable.word}, sounds like ${syllable.sound}, ${syllable.color}. Change colour`}
                  aria-expanded={pickingIndex === index}
                  style={
                    { '--rhyme-color': getRhymeColorHex(syllable.color) } as React.CSSProperties
                  }
                  onClick={() => setPickingIndex(pickingIndex === index ? null : index)}
                >
                  <span className={classes.word}>{syllable.word}</span>
                  <span className={classes.sound}>{syllable.sound}</span>
                </UnstyledButton>
              ))}
            </div>
            {picking ? (
              <Group gap={4} role="group" aria-label={`Colour of ${picking.word}`}>
                {RHYME_COLORS.map((color) => (
                  <UnstyledButton
                    key={color.id}
                    className={classes.swatch}
                    aria-label={color.label}
                    aria-pressed={picking.color === color.id}
                    style={{ '--rhyme-color': color.hex } as React.CSSProperties}
                    onClick={() => {
                      setPickedColors({ ...pickedColors, [pickingIndex!]: color.id });
                      setPickingIndex(null);
                    }}
                  />
                ))}
              </Group>
            ) : null}
            <Text size="xs" c="dimmed" role="status">
              {matchedTag
                ? `Rhymes with “${matchedTag.syllables.map((syllable) => syllable.word).join('-')}” on line ${
                    lines.findIndex((item) => item.id === matchedTag.lineId) + 1
                  }, last ${multi.match!.syllableCount} syllables.`
                : 'New rhyme, with colours of its own.'}
            </Text>
          </Stack>
        ) : null}

        {corrections.length > 0 ? (
          <Checkbox
            size="xs"
            checked={isRemembering}
            onChange={(event) => setRemembering(event.currentTarget.checked)}
            label={`Remember ${corrections
              .map((entry) => `${entry.phrase} (${entry.sounds.join('-')})`)
              .join(' and ')}`}
            description="Used for these words from now on, in every battle."
          />
        ) : null}

        <Group gap="xs" grow>
          {onCancel ? (
            <Button size="xs" variant="default" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button size="xs" type="submit" disabled={!multi}>
            {submitLabel}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
