import { Modal, Text } from '@mantine/core';
import { ReferencesEditor } from '@/pages/Verses/components/ReferencesEditor';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseReference } from '@/pages/Verses/lib/references';

type VerseGroupReferencesModalProps = {
  opened: boolean;
  onClose: () => void;
  group: EditableVerseGroup | null;
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  currentBattleId?: string;
  allReferences: EditableVerseReference[];
  onChange: (references: EditableVerseReference[]) => void;
};

export function VerseGroupReferencesModal({
  opened,
  onClose,
  group,
  lines,
  verseGroups,
  currentBattleId,
  allReferences,
  onChange,
}: VerseGroupReferencesModalProps) {
  return (
    <Modal
      opened={opened && group !== null}
      onClose={onClose}
      title={`Verse group references — ${group?.label || 'Untitled group'}`}
      size="md"
    >
      {group ? (
        <>
          <Text size="sm" mb="md" c="dimmed">
            Lines {group.startLineId}–{group.endLineId} · {group.speaker}
          </Text>

          <ReferencesEditor
            scope="verse-group"
            references={allReferences}
            lines={lines}
            verseGroups={verseGroups}
            currentBattleId={currentBattleId}
            sourceVerseGroupId={group.id}
            onChange={onChange}
          />
        </>
      ) : null}
    </Modal>
  );
}
