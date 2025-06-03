import { FC, useEffect } from 'react';
import { Button, Flex, Input, Title } from '@mantine/core';
import { useDebouncedState } from '@mantine/hooks';

interface PageHeaderProps {
  title: string;
  onAdd?: () => void;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
}

export const PageHeader: FC<PageHeaderProps> = ({ title, onAdd, onSearch, searchPlaceholder }) => {
  const [searchText, setSearchText] = useDebouncedState('', 500);

  useEffect(() => {
    onSearch?.(searchText);
  }, [searchText]);

  return (
    <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
      <Title order={3}>{title}</Title>

      <Flex gap="md">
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
