import { FC } from 'react';
import { FaSliders } from 'react-icons/fa6';
import { Badge, Button, MultiSelect, Popover, Stack, Switch, Text } from '@mantine/core';

export interface AdvancedToggle {
  key: string;
  label: string;
  /** One short line saying what the list shows while the toggle is on. */
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Never set; tells a toggle from a dropdown. */
  options?: undefined;
}

/** Options of one field that can be combined, as one dropdown. */
export interface AdvancedMultiSelect {
  key: string;
  label: string;
  /** Shown while nothing is picked, e.g. "Any status". */
  placeholder: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
}

export type AdvancedFilter = AdvancedToggle | AdvancedMultiSelect;

const isInUse = (filter: AdvancedFilter) =>
  filter.options ? filter.value.length > 0 : filter.checked;

interface AdvancedFiltersProps {
  filters: AdvancedFilter[];
}

/**
 * The one home for a list page's extra filters: a header button showing how
 * many are in use, opening a panel of identical switches and dropdowns.
 */
export const AdvancedFilters: FC<AdvancedFiltersProps> = ({ filters }) => {
  const activeCount = filters.filter(isInUse).length;

  return (
    <Popover position="bottom-start" shadow="md" withArrow trapFocus returnFocus>
      <Popover.Target>
        <Button
          size="sm"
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
      <Popover.Dropdown w={300}>
        <Stack gap="md">
          <Text size="xs" fw={600} c="dimmed" tt="uppercase">
            Advanced filters
          </Text>
          {filters.map((filter) =>
            filter.options ? (
              <MultiSelect
                key={filter.key}
                size="sm"
                label={filter.label}
                placeholder={filter.value.length === 0 ? filter.placeholder : undefined}
                data={filter.options}
                value={filter.value}
                onChange={filter.onChange}
                clearable
                // Inside the panel, or picking an option counts as a click outside and closes it.
                comboboxProps={{ withinPortal: false, shadow: 'md' }}
              />
            ) : (
              <Switch
                key={filter.key}
                size="sm"
                label={filter.label}
                description={filter.description}
                checked={filter.checked}
                onChange={(event) => filter.onChange(event.currentTarget.checked)}
              />
            )
          )}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
};
