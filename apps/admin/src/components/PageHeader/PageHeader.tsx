import { FC, useEffect } from 'react';
import { FaFilterCircleXmark } from 'react-icons/fa6';
import { Button, Flex, Input, Select, Title, Tooltip, UnstyledButton } from '@mantine/core';
import { useDebouncedState } from '@mantine/hooks';

interface BasePageHeaderProps {
  title: string;
  onAdd?: () => void;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
}

type RowsPerPageConfig =
  | {
      onRowsPerPageChange: (value: number) => void;
      rowsPerPage: number;
    }
  | {
      onRowsPerPageChange?: never;
      rowsPerPage?: never;
    };

type ShowFilterConfig =
  | {
      clearFilters: () => void;
      hasFilters: boolean;
    }
  | {
      clearFilters?: never;
      hasFilters?: never;
    };

type PageHeaderProps = BasePageHeaderProps & RowsPerPageConfig & ShowFilterConfig;

export const PageHeader: FC<PageHeaderProps> = ({
  title,
  onAdd,
  onSearch,
  searchPlaceholder,
  onRowsPerPageChange,
  rowsPerPage,
  clearFilters,
  hasFilters,
}) => {
  const [searchText, setSearchText] = useDebouncedState('', 500);

  useEffect(() => {
    onSearch?.(searchText);
  }, [searchText]);

  return (
    <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
      <Title order={3}>{title}</Title>

      <Flex gap="md">
        {hasFilters && (
          <Tooltip label="Clear Filters" withArrow>
            <UnstyledButton onClick={clearFilters}>
              <FaFilterCircleXmark />
            </UnstyledButton>
          </Tooltip>
        )}

        {onRowsPerPageChange && (
          <Select
            data={['5', '10', '25', '50', '100']}
            size="sm"
            style={{ width: '70px' }}
            value={rowsPerPage?.toString()}
            onChange={(e) => onRowsPerPageChange(+e!)}
          />
        )}

        {onSearch && (
          <Input
            placeholder={searchPlaceholder || 'Search'}
            onChange={(e) => setSearchText(e.target.value)}
          />
        )}

        {onAdd && <Button onClick={onAdd}>Add</Button>}
      </Flex>
    </Flex>
  );
};
