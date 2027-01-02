import { FC } from 'react';
import { FaSliders } from 'react-icons/fa6';
import { Badge, Button, MultiSelect, Popover, Select, Stack, Switch, Text } from '@mantine/core';

export interface AdvancedToggle {
  kind?: 'toggle';
  key: string;
  label: string;
  /** One short line saying what the list shows while the toggle is on. */
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Options of one field that can be combined, as one dropdown. */
export interface AdvancedMultiSelect {
  kind: 'multi';
  key: string;
  label: string;
  /** Shown while nothing is picked, e.g. "Any status". */
  placeholder: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
}

/** Options of one field that exclude each other, as one dropdown; null means any. */
export interface AdvancedSelect {
  kind: 'single';
  key: string;
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
  value: string | null;
  onChange: (value: string | null) => void;
}

export type AdvancedFilter = AdvancedToggle | AdvancedMultiSelect | AdvancedSelect;

const isInUse = (filter: AdvancedFilter) => {
  switch (filter.kind) {
    case 'multi':
      return filter.value.length > 0;
    case 'single':
      return filter.value !== null;
    default:
      return filter.checked;
  }
};

// Inside the panel, or picking an option counts as a click outside and closes it.
const DROPDOWN_PROPS = { withinPortal: false, shadow: 'md' } as const;

const FilterControl: FC<{ filter: AdvancedFilter }> = ({ filter }) => {
  switch (filter.kind) {
    case 'multi':
      return (
        <MultiSelect
          size="sm"
          label={filter.label}
          placeholder={filter.value.length === 0 ? filter.placeholder : undefined}
          data={filter.options}
          value={filter.value}
          onChange={filter.onChange}
          clearable
          comboboxProps={DROPDOWN_PROPS}
        />
      );
    case 'single':
      return (
        <Select
          size="sm"
          label={filter.label}
          placeholder={filter.placeholder}
          data={filter.options}
          value={filter.value}
          onChange={filter.onChange}
          clearable
          comboboxProps={DROPDOWN_PROPS}
        />
      );
    default:
      return (
        <Switch
          size="sm"
          label={filter.label}
          description={filter.description}
          checked={filter.checked}
          onChange={(event) => filter.onChange(event.currentTarget.checked)}
        />
      );
  }
};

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
          {filters.map((filter) => (
            <FilterControl key={filter.key} filter={filter} />
          ))}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
};
