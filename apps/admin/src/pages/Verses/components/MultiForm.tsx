import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Group, Stack, Text, TextInput, UnstyledButton } from '@mantine/core';
import {
  colorMulti,
  getOtherMultis,
  guessSound,
  isSound,
  parseSounds,
  splitIntoSyllables,
} from '@/pages/Verses/lib/multis';
import {
  createRhymeTagId,
  getRhymeColorHex,
  parseHyphenPhrase,
  resolveSyllableSpans,
  RHYME_COLORS,
  type EditableLineRhymeTag,
  type RhymeColorId,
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
  onSave: (tag: EditableLineRhymeTag) => void;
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

function getProblem(parts: string[], isInLine: boolean, sounds: string[]) {
  if (parts.length === 0) {
    return null;
  }
  if (!isInLine) {
    return { field: 'syllables', message: 'The line does not have these syllables in this order.' };
  }
  if (sounds.length !== parts.length) {
    return {
      field: 'sounds',
      message: `${parts.length} syllables need ${parts.length} sounds; there are ${sounds.length}.`,
    };
  }
  if (!sounds.every(isSound)) {
    return { field: 'sounds', message: 'Each sound is A, E, I, O or U.' };
  }
  return null;
}

export function MultiForm({ line, lines, tags, highlight, onSave, onCancel }: MultiFormProps) {
  const syllablesRef = useRef<HTMLInputElement>(null);
  const hasHighlight = highlight !== undefined;

  // After highlighting, Enter saves the multi as it was guessed.
  useEffect(() => {
    if (hasHighlight) {
      syllablesRef.current?.focus({ preventScroll: true });
    }
  }, [hasHighlight]);

  const [phrase, setPhrase] = useState(() =>
    highlight ? splitIntoSyllables(line.text.slice(highlight.start, highlight.end)).join('-') : ''
  );
  // Null while the sounds are still the ones guessed from the syllables.
  const [typedSounds, setTypedSounds] = useState<string | null>(null);
  const [pickedColors, setPickedColors] = useState<Record<number, RhymeColorId>>({});
  const [pickingIndex, setPickingIndex] = useState<number | null>(null);

  const parts = useMemo(() => parseHyphenPhrase(phrase), [phrase]);
  const soundsText = typedSounds ?? parts.map(guessSound).join('-');
  const sounds = useMemo(() => parseSounds(soundsText), [soundsText]);
  const spans = useMemo(
    () => findSpans(line.text, parts, highlight),
    [highlight, line.text, parts]
  );
  const problem = getProblem(parts, spans !== null, sounds);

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
        color: pickedColors[index] ?? colors[index]!,
      })),
    };
  }, [line.id, lines, pickedColors, problem, sounds, spans, tags]);

  const forgetPickedColors = () => {
    setPickedColors({});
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
        onSave({ id: createRhymeTagId(), lineId: line.id, syllables: multi.syllables });
        setPhrase('');
        setTypedSounds(null);
        forgetPickedColors();
      }}
    >
      <Stack gap="sm">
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

        <Group gap="xs" grow>
          {onCancel ? (
            <Button size="xs" variant="default" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button size="xs" type="submit" disabled={!multi}>
            Save multi
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
