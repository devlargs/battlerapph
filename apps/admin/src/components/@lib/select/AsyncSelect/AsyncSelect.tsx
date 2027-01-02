import { FC, useRef, useState } from 'react';
import { ComboboxItem, Loader, OptionsFilter, Select } from '@mantine/core';
import { CustomSelectProps } from '@/types/select';

/** Value of the "add new" option; never passed to `onChange`. */
export const CREATE_OPTION_VALUE = '__async-select-create__';

export interface CreateOption {
  /** Option label: `search` is the typed text when no option matches it exactly, else ''. */
  label: (search: string) => string;
  /** Called with the typed text (or '') when the option is picked. */
  onCreate: (search: string) => void;
}

/** Mantine's default filter (label contains the search), but the create option always stays. */
const keepCreateOption: OptionsFilter = ({ options, search }) => {
  const needle = search.toLowerCase().trim();
  return options.filter((option) => {
    const item = option as ComboboxItem;
    return item.value === CREATE_OPTION_VALUE || item.label.toLowerCase().includes(needle);
  });
};

interface AsyncSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string | null) => void;
  data: Array<{ value: string; label: string }>;
  placeholder?: string;
  label?: string;
  searchable?: boolean;
  onSearchChange?: (searchValue: string) => void;
  searchValue?: string;
  comboboxProps?: React.ComponentProps<typeof Select>['comboboxProps'];
  loading?: boolean;
  resolving?: boolean;
  /** Adds an "add new" option at the end of the list. */
  createOption?: CreateOption;
  /** Replaces the default filter, which keeps the labels that contain the typed text. */
  filter?: OptionsFilter;
}

export const AsyncSelect: FC<AsyncSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
  data,
  placeholder = 'Search and select item',
  label,
  searchable = true,
  onSearchChange,
  searchValue = '',
  comboboxProps,
  loading = false,
  resolving = false,
  createOption,
  filter,
}) => {
  const [localSearchText, setLocalSearchText] = useState<string>(searchValue);

  const itemCacheRef = useRef<Map<string, string>>(new Map());

  data.forEach((item) => {
    itemCacheRef.current.set(item.value, item.label);
  });

  const options = [...data];

  const cachedLabel = value ? itemCacheRef.current.get(value) : undefined;
  if (value && cachedLabel && !options.some((option) => option.value === value)) {
    options.push({
      value,
      label: cachedLabel,
    });
  }

  const typed = localSearchText.trim();
  const createSearch =
    typed && !options.some((option) => option.label.toLowerCase() === typed.toLowerCase())
      ? typed
      : '';
  if (createOption && !loading) {
    options.push({ value: CREATE_OPTION_VALUE, label: createOption.label(createSearch) });
  }

  const handleChange = (nextValue: string | null) => {
    if (nextValue === CREATE_OPTION_VALUE) {
      createOption?.onCreate(createSearch);
      return;
    }
    onChange(nextValue);
  };

  const isResolving = resolving && !!value && !cachedLabel;

  const handleSearchChange = (searchValue: string) => {
    setLocalSearchText(searchValue);
    onSearchChange?.(searchValue);
  };

  if (isResolving) {
    return (
      <Select
        placeholder="Loading…"
        label={label}
        data={[]}
        name={name}
        required={required}
        error={error}
        value={null}
        disabled
        rightSection={<Loader size="xs" />}
        aria-busy
      />
    );
  }

  return (
    <Select
      placeholder={placeholder}
      label={label}
      data={options}
      name={name}
      required={required}
      error={error}
      value={value}
      onChange={handleChange}
      onBlur={onBlur}
      disabled={disabled}
      filter={createOption ? keepCreateOption : filter}
      searchable={searchable}
      searchValue={localSearchText}
      onSearchChange={handleSearchChange}
      clearable
      comboboxProps={comboboxProps}
      rightSection={loading ? <Loader size="xs" /> : undefined}
      nothingFoundMessage={loading ? 'Searching...' : 'No results found'}
    />
  );
};
