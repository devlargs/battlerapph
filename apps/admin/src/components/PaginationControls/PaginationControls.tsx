import { memo } from 'react';
import { Flex, Group, Pagination } from '@mantine/core';

interface PaginationControlsProps {
  total: number;
  value: number;
  onChange: (page: number) => void;
}

const PaginationControls = memo(({ total, value, onChange }: PaginationControlsProps) => (
  <Flex justify="center" mt="md">
    <Pagination.Root total={total} value={value} onChange={onChange}>
      <Group gap={5} justify="center">
        <Pagination.First />
        <Pagination.Previous />
        <Pagination.Items />
        <Pagination.Next />
        <Pagination.Last />
      </Group>
    </Pagination.Root>
  </Flex>
));

export default PaginationControls;
