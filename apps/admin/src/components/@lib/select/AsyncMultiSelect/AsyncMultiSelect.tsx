import { FC, useRef, useState } from 'react';
import { MultiSelect } from '@mantine/core';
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
}) => {
  const [localSearchText, setLocalSearchText] = useState<string>(searchValue);

  // Use ref to store cache without causing re-renders
  const itemCacheRef = useRef<Map<string, string>>(new Map());

  // Update cache with new data
  data.forEach((item) => {
    itemCacheRef.current.set(item.value, item.label);
  });

  // Create options from current data and cache
  const options = [...data];

  // Add selected values that aren't in current options but are in cache
  value.forEach((selectedId) => {
    const cachedLabel = itemCacheRef.current.get(selectedId);
    if (cachedLabel && !options.some((option) => option.value === selectedId)) {
      options.push({
        value: selectedId,
        label: cachedLabel,
      });
    }
  });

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
    />
  );
};
