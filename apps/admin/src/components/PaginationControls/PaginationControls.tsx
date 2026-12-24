import { memo } from 'react';
import { Flex, Group, Pagination, Stack, Text } from '@mantine/core';

interface PaginationControlsProps {
  total: number;
  value: number;
  onChange: (page: number) => void;
  totalResults: number;
}

const PaginationControls = memo(
  ({ total, value, onChange, totalResults }: PaginationControlsProps) => (
    <Flex justify="center" mt="md">
      <Stack gap="xs" align="center">
        <Pagination.Root total={total} value={value} onChange={onChange}>
          <Group gap={5} justify="center">
            <Pagination.First />
            <Pagination.Previous />
            <Pagination.Items />
            <Pagination.Next />
            <Pagination.Last />
          </Group>
        </Pagination.Root>
        <Text size="sm" c="dimmed">
          Total Results: {totalResults.toLocaleString('en-US')}
        </Text>
      </Stack>
    </Flex>
  )
);

export default PaginationControls;
