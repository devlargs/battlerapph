import { GrNext, GrPrevious } from 'react-icons/gr';
import { Button, Flex, Select, Text } from '@mantine/core';

type PaginationProps = {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  onPrevPage: () => void;
  onNextPage: () => void;
  rowsPerPage: number;
  onRowsPerPageChange: (value: string | null) => void;
};

export function Pagination({
  hasNextPage,
  hasPreviousPage,
  onPrevPage,
  onNextPage,
  onRowsPerPageChange,
  rowsPerPage,
}: PaginationProps) {
  return (
    <Flex justify="flex-end" mt="xl">
      <Flex direction="row" gap="md" align="center">
        <Text size="sm">Rows per page</Text>
        <Select
          placeholder="Pick value"
          data={['1', '5', '10', '25', '50', '100']}
          size="xs"
          value={rowsPerPage.toString()}
          onChange={(e) => onRowsPerPageChange(e)}
        />
        <Button
          variant="outline"
          size="xs"
          onClick={onPrevPage}
          data-disabled={!hasPreviousPage}
          disabled={!hasPreviousPage}
        >
          <GrPrevious />
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={onNextPage}
          data-disabled={!hasNextPage}
          disabled={!hasNextPage}
        >
          <GrNext />
        </Button>
      </Flex>
    </Flex>
  );
}
