import { MdGavel } from 'react-icons/md';
import { Badge, ThemeIcon, Tooltip } from '@mantine/core';

const LABEL = 'Moved to judging';
// Mantine's own light-variant green is too pale to read on the light theme.
const TEXT_COLOR = 'light-dark(var(--mantine-color-green-9), var(--mantine-color-green-3))';

/** Says that lines are in Judging; `compact` is the icon alone, for a single line. */
export function JudgingMark({ compact = false, className }: JudgingMarkProps) {
  if (compact) {
    return (
      <Tooltip label={LABEL} withArrow openDelay={400}>
        <ThemeIcon
          className={className}
          role="img"
          aria-label={LABEL}
          variant="light"
          color="green"
          c={TEXT_COLOR}
          size="sm"
        >
          <MdGavel size={12} />
        </ThemeIcon>
      </Tooltip>
    );
  }

  return (
    <Badge
      className={className}
      variant="light"
      color="green"
      c={TEXT_COLOR}
      tt="none"
      leftSection={<MdGavel size={12} />}
    >
      {LABEL}
    </Badge>
  );
}

type JudgingMarkProps = {
  compact?: boolean;
  className?: string;
};
