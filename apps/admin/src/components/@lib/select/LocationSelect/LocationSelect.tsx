import { FC, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useGetLocationByIdQuery, useGetLocationsQuery } from '@/graphql/generated/types';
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

  const { data, isFetching } = useGetLocationsQuery({
    filters: {
      limit: SEARCH_LIMIT,
      sortBy: 'name',
      ...(debouncedSearchText ? { name: { contains: debouncedSearchText } } : {}),
    },
  });

  const searchLocations = data?.locations.edges.map((edge) => edge.node) || [];

  const isSelectedInSearch = searchLocations.some((location) => location._id === value);

  const { data: selectedLocationData } = useGetLocationByIdQuery(
    { id: value },
    {
      enabled: !!value && !isSelectedInSearch,
    }
  );

  const selectedLocation = selectedLocationData?.location;

  const options = useMemo(() => {
    const uniqueLocations = new Map<string, string>();

    searchLocations.forEach((location) => {
      uniqueLocations.set(location._id, location.name);
    });

    if (selectedLocation && !uniqueLocations.has(selectedLocation._id)) {
      uniqueLocations.set(selectedLocation._id, selectedLocation.name);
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
