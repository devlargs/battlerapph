import { Modal, Text } from '@mantine/core';
import { RhymeTagsEditor } from '@/pages/Verses/components/RhymeTagsEditor';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';

type LineRhymeTagsModalProps = {
  opened: boolean;
  onClose: () => void;
  line: EditableVerseLine | null;
  displayIndex: number | null;
  allTags: EditableLineRhymeTag[];
  onChange: (tags: EditableLineRhymeTag[]) => void;
};

export function LineRhymeTagsModal({
  opened,
  onClose,
  line,
  displayIndex,
  allTags,
  onChange,
}: LineRhymeTagsModalProps) {
  const lineTags = line ? allTags.filter((tag) => tag.lineId === line.id) : [];
  const otherTags = line ? allTags.filter((tag) => tag.lineId !== line.id) : allTags;

  const handleLineTagsChange = (updatedLineTags: EditableLineRhymeTag[]) => {
    onChange([...otherTags, ...updatedLineTags]);
  };

  const titleIndex =
    displayIndex != null
      ? String(displayIndex).padStart(2, '0')
      : line
        ? String(line.id)
        : '';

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

          <RhymeTagsEditor
            lines={[line]}
            tags={lineTags}
            selectedLineId={line.id}
            onChange={handleLineTagsChange}
          />
        </>
      ) : null}
    </Modal>
  );
}
