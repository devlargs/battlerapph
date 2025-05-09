import { FC } from 'react';
import { Button, Flex, Title } from '@mantine/core';

interface PageHeaderProps {
  title: string;
  onAdd?: () => void;
}

export const PageHeader: FC<PageHeaderProps> = ({ title, onAdd }) => (
  <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
    <Title order={3}>{title}</Title>
    {onAdd && <Button onClick={onAdd}>Add</Button>}
  </Flex>
);
