import { FC } from 'react';
import { FaSliders } from 'react-icons/fa6';
import { Badge, Button, Popover, Stack, Switch, Text } from '@mantine/core';

export interface AdvancedFilter {
  key: string;
  label: string;
  /** One short line saying what the list shows while the toggle is on. */
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

interface AdvancedFiltersProps {
  filters: AdvancedFilter[];
}

/**
 * The one home for a list page's on/off filters: a header button showing how
 * many are on, opening a panel of identical switches.
 */
export const AdvancedFilters: FC<AdvancedFiltersProps> = ({ filters }) => {
  const activeCount = filters.filter((filter) => filter.checked).length;

  return (
    <Popover position="bottom-start" shadow="md" withArrow trapFocus returnFocus>
      <Popover.Target>
        <Button
          size="xs"
          variant={activeCount > 0 ? 'light' : 'default'}
          leftSection={<FaSliders aria-hidden />}
          rightSection={
            activeCount > 0 ? (
              <Badge size="sm" circle aria-label={`${activeCount} on`}>
                {activeCount}
              </Badge>
            ) : null
          }
        >
          Advanced filters
        </Button>
      </Popover.Target>
      <Popover.Dropdown maw={320}>
        <Stack gap="md">
          <Text size="xs" fw={600} c="dimmed" tt="uppercase">
            Advanced filters
          </Text>
          {filters.map((filter) => (
            <Switch
              key={filter.key}
              size="sm"
              label={filter.label}
              description={filter.description}
              checked={filter.checked}
              onChange={(event) => filter.onChange(event.currentTarget.checked)}
            />
          ))}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
};
