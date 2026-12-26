import { Modal, Text } from '@mantine/core';
import { RhymeTagsEditor } from '@/pages/Verses/components/RhymeTagsEditor';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

type LineRhymeTagsModalProps = {
  opened: boolean;
  onClose: () => void;
  line: EditableVerseLine | null;
  displayIndex: number | null;
  lines: EditableVerseLine[];
  allTags: EditableLineRhymeTag[];
  onChange: (tags: EditableLineRhymeTag[]) => void;
};

export function LineRhymeTagsModal({
  opened,
  onClose,
  line,
  displayIndex,
  lines,
  allTags,
  onChange,
}: LineRhymeTagsModalProps) {
  const titleIndex =
    displayIndex != null ? String(displayIndex).padStart(2, '0') : line ? String(line.id) : '';

  return (
    <Modal
      opened={opened && line !== null}
      onClose={onClose}
      title={`Multi-syllable rhymes — line ${titleIndex}`}
      size="md"
    >
      {line ? (
        <>
          <Text size="sm" mb="md" lineClamp={3} title={line.text}>
            {line.text}
          </Text>

          <RhymeTagsEditor line={line} lines={lines} tags={allTags} onChange={onChange} />
        </>
      ) : null}
    </Modal>
  );
}
