import { useMemo, useState } from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Group,
  NumberInput,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
} from '@mantine/core';
import { MdAdd, MdCheck, MdDelete } from 'react-icons/md';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import {
  createRhymeTagId,
  getRhymeColorHex,
  parseHyphenPhrase,
  resolveSyllableSpans,
  RHYME_COLORS,
  type EditableLineRhymeTag,
  type EditableRhymeSyllable,
  type RhymeColorId,
} from '@/pages/Verses/lib/rhyme-tags';

type RhymeTagsEditorProps = {
  lines: EditableVerseLine[];
  tags: EditableLineRhymeTag[];
  selectedLineId: number | null;
  onChange: (tags: EditableLineRhymeTag[]) => void;
};

function SyllableColorPicker({
  syllable,
  onColorChange,
}: {
  syllable: EditableRhymeSyllable;
  onColorChange: (color: RhymeColorId) => void;
}) {
  return (
    <Box
      p="xs"
      style={{
        border: `1px solid ${getRhymeColorHex(syllable.color)}`,
        borderRadius: 'var(--mantine-radius-sm)',
        minWidth: 88,
      }}
    >
      <Text
        size="xs"
        fw={700}
        ta="center"
        mb={6}
        style={{ color: getRhymeColorHex(syllable.color) }}
      >
        {syllable.word.toUpperCase()}
      </Text>
      <Group gap={4} justify="center" wrap="wrap">
        {RHYME_COLORS.map((color) => (
          <UnstyledButton
            key={color.id}
            aria-label={`${syllable.word} — ${color.label}`}
            onClick={() => onColorChange(color.id)}
            style={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              backgroundColor: color.hex,
              border:
                syllable.color === color.id
                  ? '2px solid var(--mantine-color-white)'
                  : '1px solid var(--mantine-color-default-border)',
              boxShadow:
                syllable.color === color.id
                  ? '0 0 0 1px var(--mantine-color-dark-4)'
                  : undefined,
            }}
          />
        ))}
      </Group>
    </Box>
  );
}

export function RhymeTagsEditor({
  lines,
  tags,
  selectedLineId,
  onChange,
}: RhymeTagsEditorProps) {
  const [targetLineId, setTargetLineId] = useState<number | string>('');
  const [phraseInput, setPhraseInput] = useState('');
  const [draftSyllables, setDraftSyllables] = useState<EditableRhymeSyllable[] | null>(
    null,
  );

  const effectiveLineId = useMemo(() => {
    if (selectedLineId !== null) {
      return selectedLineId;
    }
    if (targetLineId === '' || targetLineId === null) {
      return null;
    }
    const parsed = Number(targetLineId);
    return Number.isFinite(parsed) ? parsed : null;
  }, [selectedLineId, targetLineId]);

  const targetLine = useMemo(
    () => lines.find((line) => line.id === effectiveLineId) ?? null,
    [effectiveLineId, lines],
  );

  const handleParsePhrase = () => {
    if (!targetLine) {
      return;
    }
    const parts = parseHyphenPhrase(phraseInput);
    if (parts.length === 0) {
      setDraftSyllables(null);
      return;
    }
    const resolved = resolveSyllableSpans(targetLine.text, parts);
    setDraftSyllables(resolved);
  };

  const handleSaveTag = () => {
    if (!targetLine || !draftSyllables?.length) {
      return;
    }
    onChange([
      ...tags,
      {
        id: createRhymeTagId(),
        lineId: targetLine.id,
        syllables: draftSyllables,
      },
    ]);
    setPhraseInput('');
    setDraftSyllables(null);
  };

  const removeTag = (tagId: string) => {
    onChange(tags.filter((tag) => tag.id !== tagId));
  };

  const updateDraftColor = (index: number, color: RhymeColorId) => {
    if (!draftSyllables) {
      return;
    }
    setDraftSyllables(
      draftSyllables.map((syllable, syllableIndex) =>
        syllableIndex === index ? { ...syllable, color } : syllable,
      ),
    );
  };

  const sortedTags = [...tags].sort((a, b) => a.lineId - b.lineId || a.id.localeCompare(b.id));

  return (
    <Stack gap="sm">
      <Group justify="space-between" align="center">
        <Text size="sm" fw={600}>
          Multi-syllable rhymes {tags.length > 0 ? `(${tags.length})` : ''}
        </Text>
      </Group>

      <Text size="xs" c="dimmed">
        Select one line in the table (or enter a line ID). Type a hyphenated phrase (e.g.{' '}
        <Text span ff="monospace">
          task-ko
        </Text>
        ) and match colors across lines for the same rhyme slot.
      </Text>

      {selectedLineId === null ? (
        <NumberInput
          label="Line ID"
          placeholder="295"
          min={0}
          value={targetLineId}
          onChange={setTargetLineId}
        />
      ) : (
        <Text size="xs">
          Target line: <strong>{selectedLineId}</strong>
        </Text>
      )}

      {targetLine ? (
        <Text size="xs" c="dimmed" lineClamp={2} title={targetLine.text}>
          {targetLine.text}
        </Text>
      ) : effectiveLineId !== null ? (
        <Text size="xs" c="red">
          Line {effectiveLineId} not found.
        </Text>
      ) : null}

      <TextInput
        label="Rhyme phrase (hyphens)"
        placeholder="task-ko"
        value={phraseInput}
        onChange={(event) => setPhraseInput(event.currentTarget.value)}
        onBlur={handleParsePhrase}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            handleParsePhrase();
          }
        }}
      />

      {draftSyllables ? (
        <Stack gap="xs">
          <Text size="xs" fw={600}>
            Click syllables to set colors:
          </Text>
          <Group gap="xs" wrap="wrap">
            {draftSyllables.map((syllable, index) => (
              <SyllableColorPicker
                key={`${syllable.word}-${index}`}
                syllable={syllable}
                onColorChange={(color) => updateDraftColor(index, color)}
              />
            ))}
          </Group>
          <Button
            size="xs"
            variant="light"
            leftSection={<MdCheck size={14} />}
            onClick={handleSaveTag}
            disabled={!targetLine}
          >
            Save rhyme tag
          </Button>
        </Stack>
      ) : phraseInput.trim() && targetLine ? (
        <Text size="xs" c="dimmed">
          Could not find all parts in this line. Check spelling or hyphenation.
        </Text>
      ) : null}

      {sortedTags.length > 0 ? (
        <Stack gap="xs">
          <Text size="xs" fw={600}>
            Configured tags
          </Text>
          {sortedTags.map((tag) => (
            <Group
              key={tag.id}
              gap="xs"
              wrap="nowrap"
              align="center"
              style={{
                border: '1px solid var(--mantine-color-default-border)',
                borderRadius: 'var(--mantine-radius-sm)',
                padding: '6px 8px',
              }}
            >
              <Text size="xs" c="dimmed" w={36}>
                #{tag.lineId}
              </Text>
              <Group gap={4} wrap="wrap" style={{ flex: 1 }}>
                {tag.syllables.map((syllable, index) => (
                  <Text
                    key={`${tag.id}-${index}`}
                    size="xs"
                    fw={700}
                    px={6}
                    py={2}
                    style={{
                      borderRadius: 4,
                      backgroundColor: `${getRhymeColorHex(syllable.color)}22`,
                      color: getRhymeColorHex(syllable.color),
                      border: `1px solid ${getRhymeColorHex(syllable.color)}`,
                    }}
                  >
                    {syllable.word.toUpperCase()}
                  </Text>
                ))}
              </Group>
              <ActionIcon
                variant="subtle"
                color="red"
                size="sm"
                aria-label="Delete rhyme tag"
                onClick={() => removeTag(tag.id)}
              >
                <MdDelete size={14} />
              </ActionIcon>
            </Group>
          ))}
        </Stack>
      ) : (
        <Text size="xs" c="dimmed">
          No rhyme tags yet.
        </Text>
      )}

      <Button
        size="compact-xs"
        variant="subtle"
        leftSection={<MdAdd size={14} />}
        onClick={handleParsePhrase}
        disabled={!phraseInput.trim() || !targetLine}
      >
        Preview hyphen split
      </Button>
    </Stack>
  );
}
