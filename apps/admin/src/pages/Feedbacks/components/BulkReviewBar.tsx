import { Button, Group, Paper, Text } from '@mantine/core';

export type BulkAction = 'accept' | 'reject';

interface BulkReviewBarProps {
  count: number;
  onAction: (action: BulkAction) => void;
  onClear: () => void;
}

/** Shown above the Feedback list while rows are picked: how many, and what to do with them. */
export function BulkReviewBar({ count, onAction, onClear }: BulkReviewBarProps) {
  return (
    <Paper withBorder px="md" py="xs" mt="md" role="region" aria-label="Picked feedback">
      <Group justify="space-between" wrap="nowrap">
        <Group gap="sm" wrap="nowrap">
          <Text size="sm" fw={600}>
            {count} picked
          </Text>
          <Button size="compact-sm" variant="subtle" color="gray" onClick={onClear}>
            Clear
          </Button>
        </Group>
        <Group gap="xs" wrap="nowrap">
          <Button size="compact-sm" color="red" onClick={() => onAction('reject')}>
            Reject {count}
          </Button>
          <Button size="compact-sm" color="green" onClick={() => onAction('accept')}>
            Accept {count}
          </Button>
        </Group>
      </Group>
    </Paper>
  );
}
