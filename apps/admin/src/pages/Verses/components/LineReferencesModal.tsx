import { Modal, Stack, Text } from '@mantine/core';
import { ReferencesEditor } from '@/pages/Verses/components/ReferencesEditor';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import { getHighlightReferencesForLine, type EditableVerseReference } from '@/pages/Verses/lib/references';

type LineReferencesModalProps = {
  opened: boolean;
  onClose: () => void;
  line: EditableVerseLine | null;
  displayIndex: number | null;
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  currentBattleId?: string;
  allReferences: EditableVerseReference[];
  onChange: (references: EditableVerseReference[]) => void;
};

export function LineReferencesModal({
  opened,
  onClose,
  line,
  displayIndex,
  lines,
  verseGroups,
  currentBattleId,
  allReferences,
  onChange,
}: LineReferencesModalProps) {
  const titleIndex =
    displayIndex != null
      ? String(displayIndex).padStart(2, '0')
      : line
        ? String(line.id)
        : '';

  const highlightReferences = line
    ? getHighlightReferencesForLine(allReferences, line.id)
    : [];

  return (
    <Modal
      opened={opened && line !== null}
      onClose={onClose}
      title={`Line references — line ${titleIndex}`}
      size="md"
    >
      {line ? (
        <Stack gap="lg">
          <Text size="sm" lineClamp={3} title={line.text}>
            {line.text}
          </Text>

          <ReferencesEditor
            scope="line"
            references={allReferences}
            lines={lines}
            verseGroups={verseGroups}
            currentBattleId={currentBattleId}
            sourceLineId={line.id}
            onChange={onChange}
          />

          {highlightReferences.length > 0 ? (
            <Stack gap="xs">
              <Text size="sm" fw={600}>
                Highlight references on this line
              </Text>
              <Text size="xs" c="dimmed">
                Use the chips under the line to edit highlight references.
              </Text>
              {highlightReferences.map((reference) => {
                const label =
                  reference.start != null && reference.end != null
                    ? line.text.slice(reference.start, reference.end)
                    : 'Highlight';

                return (
                  <Text key={reference.id} size="sm">
                    <Text span fw={600}>
                      “{label}”
                    </Text>
                    {' · '}
                    {reference.kind.replace('highlight-', '').replace('-', ' ')}
                  </Text>
                );
              })}
            </Stack>
          ) : null}
        </Stack>
      ) : null}
    </Modal>
  );
}
