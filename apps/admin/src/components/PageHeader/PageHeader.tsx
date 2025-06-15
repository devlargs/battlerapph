import { FC, useEffect } from 'react';
import { Button, Flex, Input, Select, Title } from '@mantine/core';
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
      onRowsPerPageChange?: undefined;
      rowsPerPage?: undefined;
    };

type PageHeaderProps = BasePageHeaderProps & RowsPerPageConfig;

export const PageHeader: FC<PageHeaderProps> = ({
  title,
  onAdd,
  onSearch,
  searchPlaceholder,
  onRowsPerPageChange,
  rowsPerPage,
}) => {
  const [searchText, setSearchText] = useDebouncedState('', 500);

  useEffect(() => {
    onSearch?.(searchText);
  }, [searchText]);

  return (
    <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
      <Title order={3}>{title}</Title>

      <Flex gap="md">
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
