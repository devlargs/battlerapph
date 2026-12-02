import { FC, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useLocationQuery, useLocationsQuery } from '@/api/locations';
import { CustomSelectProps } from '@/types/select';
import { AsyncSelect } from '../AsyncSelect';

interface LocationSelectProps extends CustomSelectProps {
  label?: string;
  placeholder?: string;
  comboboxProps?: React.ComponentProps<typeof AsyncSelect>['comboboxProps'];
}

const SEARCH_LIMIT = 20;

export const LocationSelect: FC<LocationSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
  label,
  placeholder,
  comboboxProps,
}) => {
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebouncedValue(searchText, 300);

  const { data, isFetching } = useLocationsQuery({
    limit: SEARCH_LIMIT,
    sortBy: 'name',
    search: debouncedSearchText || undefined,
  });

  const searchLocations = useMemo(() => data?.items ?? [], [data]);

  const isSelectedInSearch = searchLocations.some((location) => location.id === value);

  const { data: selectedLocation } = useLocationQuery(value, {
    enabled: !!value && !isSelectedInSearch,
  });

  const options = useMemo(() => {
    const uniqueLocations = new Map<string, string>();

    searchLocations.forEach((location) => {
      uniqueLocations.set(location.id, location.name);
    });

    if (selectedLocation && !uniqueLocations.has(selectedLocation.id)) {
      uniqueLocations.set(selectedLocation.id, selectedLocation.name);
    }

    return Array.from(uniqueLocations, ([optionValue, optionLabel]) => ({
      value: optionValue,
      label: optionLabel,
    }));
  }, [searchLocations, selectedLocation]);

  const handleSearchChange = (searchValue: string) => {
    setSearchText(searchValue);
  };

  const isSearching = isFetching || searchText !== debouncedSearchText;

  return (
    <AsyncSelect
      placeholder={placeholder || 'Search and select a location'}
      label={label || 'Location'}
      name={name}
      required={required}
      error={error}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
      data={options}
      searchValue={searchText}
      onSearchChange={handleSearchChange}
      comboboxProps={comboboxProps}
      loading={isSearching}
    />
  );
};
