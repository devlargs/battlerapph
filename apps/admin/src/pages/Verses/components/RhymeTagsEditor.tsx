import { MdDelete } from 'react-icons/md';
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

/** The multis of one line: add one by its syllables and sounds, or delete one. */
export function RhymeTagsEditor({ line, lines, tags, onChange }: RhymeTagsEditorProps) {
  const lineTags = tags
    .filter((tag) => tag.lineId === line.id)
    .sort((a, b) => (a.syllables[0]?.start ?? 0) - (b.syllables[0]?.start ?? 0));

  return (
    <Stack gap="md">
      <MultiForm
        line={line}
        lines={lines}
        tags={tags}
        onSave={(tag) => onChange(addMulti(tags, tag))}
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
