import { FC, useRef, useState } from 'react';
import { Loader, Select } from '@mantine/core';
import { CustomSelectProps } from '@/types/select';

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
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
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
