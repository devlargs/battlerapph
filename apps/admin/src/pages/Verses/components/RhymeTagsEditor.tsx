import { useState } from 'react';
import { MdDelete, MdEdit } from 'react-icons/md';
import { ActionIcon, Group, Stack, Text } from '@mantine/core';
import { MultiForm } from '@/pages/Verses/components/MultiForm';
import { addMulti } from '@/pages/Verses/lib/multis';
import { getRhymeColorHex, type EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

type RhymeTagsEditorProps = {
  line: EditableVerseLine;
  lines: EditableVerseLine[];
  tags: EditableLineRhymeTag[];
  onChange: (tags: EditableLineRhymeTag[]) => void;
};

/** The multis of one line: add one by its syllables and sounds, edit one or delete one. */
export function RhymeTagsEditor({ line, lines, tags, onChange }: RhymeTagsEditorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = tags.find((tag) => tag.id === editingId && tag.lineId === line.id);
  const otherTags = editing ? tags.filter((tag) => tag !== editing) : tags;
  const lineTags = tags
    .filter((tag) => tag.lineId === line.id)
    .sort((a, b) => (a.syllables[0]?.start ?? 0) - (b.syllables[0]?.start ?? 0));

  return (
    <Stack gap="md">
      <MultiForm
        key={editing?.id ?? 'new'}
        line={line}
        lines={lines}
        tags={otherTags}
        initial={editing}
        submitLabel={editing ? 'Save changes' : undefined}
        onCancel={editing ? () => setEditingId(null) : undefined}
        onSave={(tag) => {
          onChange(addMulti(otherTags, tag));
          setEditingId(null);
        }}
      />

      {lineTags.length > 0 ? (
        <Stack gap="xs">
          <Text size="xs" fw={600}>
            Multis on this line
          </Text>
          {lineTags.map((tag) => (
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
                size="sm"
                aria-label={`Edit ${tag.syllables.map((syllable) => syllable.word).join('-')}`}
                aria-pressed={tag.id === editingId}
                onClick={() => setEditingId(tag.id)}
              >
                <MdEdit size={14} />
              </ActionIcon>
              <ActionIcon
                variant="subtle"
                color="red"
                size="sm"
                aria-label="Delete rhyme tag"
                onClick={() => onChange(tags.filter((item) => item.id !== tag.id))}
              >
                <MdDelete size={14} />
              </ActionIcon>
            </Group>
          ))}
        </Stack>
      ) : null}
    </Stack>
  );
}
