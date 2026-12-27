import { FC, ReactNode, useEffect, useState } from 'react';
import { FaFilterCircleXmark } from 'react-icons/fa6';
import { ActionIcon, Box, Button, Flex, Input, Select, Title, Tooltip } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { TABLE_COLUMNS_SLOT_ID } from '@/components/Table/tableColumns';
import { AdvancedFilter, AdvancedFilters } from './AdvancedFilters';

interface BasePageHeaderProps {
  title: string;
  onAdd?: () => void;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
  leftFilter?: ReactNode;
  /** Switches and dropdowns shown in the Advanced filters panel; the button is hidden when empty. */
  advancedFilters?: AdvancedFilter[];
  statusFilter?: ReactNode;
  /** Buttons shown before Add. */
  extraActions?: ReactNode;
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
  leftFilter,
  advancedFilters,
  statusFilter,
  extraActions,
  onRowsPerPageChange,
  rowsPerPage,
  clearFilters,
  hasFilters,
}) => {
  const [searchText, setSearchText] = useState('');
  const [debounced] = useDebouncedValue(searchText, 200);

  useEffect(() => {
    onSearch?.(debounced);
  }, [debounced]);

  return (
    <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
      {/* Every control in this row is size "sm", so they all share one height. */}
      <Flex gap="sm" align="center" wrap="wrap">
        <Title order={3} mr="xs">
          {title}
        </Title>
        {leftFilter}
        {advancedFilters && advancedFilters.length > 0 && (
          <AdvancedFilters filters={advancedFilters} />
        )}
      </Flex>

      <Flex gap="sm" align="center" wrap="wrap">
        {hasFilters && (
          <Tooltip label="Clear Filters" withArrow>
            <ActionIcon
              variant="default"
              size="input-sm"
              aria-label="Clear Filters"
              onClick={() => {
                clearFilters();
                setSearchText('');
                onSearch?.('');
              }}
            >
              <FaFilterCircleXmark />
            </ActionIcon>
          </Tooltip>
        )}

        {onRowsPerPageChange && (
          <Select
            data={['5', '10', '25', '50', '100']}
            size="sm"
            style={{ width: '80px' }}
            value={rowsPerPage?.toString()}
            onChange={(e) => onRowsPerPageChange(+e!)}
          />
        )}

        {statusFilter}

        {onSearch && (
          <Input
            placeholder={searchPlaceholder || 'Search'}
            onChange={(e) => setSearchText(e.target.value)}
            value={searchText}
          />
        )}

        {/* The page's table puts its Columns button here, in the toolbar row. */}
        <Box id={TABLE_COLUMNS_SLOT_ID} style={{ display: 'contents' }} />
        {extraActions}
        {onAdd && <Button onClick={onAdd}>Add</Button>}
      </Flex>
    </Flex>
  );
};
