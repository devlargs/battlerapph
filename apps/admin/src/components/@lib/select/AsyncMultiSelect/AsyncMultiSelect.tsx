import { FC, useState } from 'react';
import { MultiSelect } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useGetEmceesQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';

interface AsyncMultiSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  label?: string;
  searchable?: boolean;
  debounceMs?: number;
}

export const AsyncMultiSelect: FC<AsyncMultiSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
  placeholder = 'Search and select items',
  label,
  searchable = true,
  debounceMs = 300,
}) => {
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebouncedValue(searchText, debounceMs);

  const { data } = useGetEmceesQuery({
    filters: debouncedSearchText
      ? {
          alias: {
            contains: debouncedSearchText,
          },
        }
      : undefined,
  });

  const emcees = data?.emcees.edges.map((edge) => edge.node) || [];

  const options = emcees.map((emcee) => ({
    value: emcee._id,
    label: emcee.alias,
  }));

  const handleSearchChange = (searchValue: string) => {
    setSearchText(searchValue);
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
      searchValue={searchText}
      onSearchChange={handleSearchChange}
      clearable
    />
  );
};
