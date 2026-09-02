import { FC, useRef, useState } from 'react';
import { Loader, MultiSelect } from '@mantine/core';
import { CustomSelectProps } from '@/types/select';

interface AsyncMultiSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string[];
  onChange: (value: string[]) => void;
  data: Array<{ value: string; label: string }>;
  placeholder?: string;
  label?: string;
  searchable?: boolean;
  onSearchChange?: (searchValue: string) => void;
  searchValue?: string;
  loading?: boolean;
}

export const AsyncMultiSelect: FC<AsyncMultiSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
  data,
  placeholder = 'Search and select items',
  label,
  searchable = true,
  onSearchChange,
  searchValue = '',
  loading = false,
}) => {
  const [localSearchText, setLocalSearchText] = useState<string>(searchValue);

  const itemCacheRef = useRef<Map<string, string>>(new Map());

  data.forEach((item) => {
    itemCacheRef.current.set(item.value, item.label);
  });

  const options = [...data];

  if (data.length > 0) {
    value.forEach((selectedId) => {
      const cachedLabel = itemCacheRef.current.get(selectedId);
      if (cachedLabel && !options.some((option) => option.value === selectedId)) {
        options.push({
          value: selectedId,
          label: cachedLabel,
        });
      }
    });
  }

  const handleSearchChange = (searchValue: string) => {
    setLocalSearchText(searchValue);
    onSearchChange?.(searchValue);
  };

  return (
    <MultiSelect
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
      rightSection={loading ? <Loader size="xs" /> : undefined}
      nothingFoundMessage={loading ? 'Searching...' : 'No results found'}
    />
  );
};
