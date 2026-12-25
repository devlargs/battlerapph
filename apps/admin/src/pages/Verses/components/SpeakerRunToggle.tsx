import { MdChevronRight, MdExpandMore } from 'react-icons/md';
import { ActionIcon } from '@mantine/core';

type SpeakerRunToggleProps = {
  id: string;
  speaker: string;
  lineCount: number;
  isCollapsed: boolean;
  onToggle: () => void;
};

export function SpeakerRunToggle({
  id,
  speaker,
  lineCount,
  isCollapsed,
  onToggle,
}: SpeakerRunToggleProps) {
  const label = `${isCollapsed ? 'Expand' : 'Collapse'} ${lineCount} lines by ${speaker}`;

  return (
    <ActionIcon
      id={id}
      variant="subtle"
      color="gray"
      size="sm"
      aria-expanded={!isCollapsed}
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      {isCollapsed ? <MdChevronRight size={18} /> : <MdExpandMore size={18} />}
    </ActionIcon>
  );
}
