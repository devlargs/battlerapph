import type { ReactNode } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { Group, Paper, Text } from '@mantine/core';
import classes from './LeavingRow.module.css';

interface LeavingRowProps {
  label: string;
  /** The record is saved and its row is on the way out of the list. */
  created: boolean;
  children: ReactNode;
}

/** A draft in an "Add multiple" list; slides out once its record is created. */
export function LeavingRow({ label, created, children }: LeavingRowProps) {
  return (
    <div className={classes.slot} data-created={created || undefined}>
      <div className={classes.clip}>
        <Paper withBorder p="sm" role="group" aria-label={label} className={classes.row}>
          {children}
        </Paper>
      </div>
    </div>
  );
}

export function CreatedMark() {
  return (
    <Group gap={6} h={36} px="xs" wrap="nowrap" c="green" className={classes.created}>
      <FaCheck aria-hidden />
      <Text size="sm" fw={500}>
        Created
      </Text>
    </Group>
  );
}
