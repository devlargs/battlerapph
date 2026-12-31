import { FC, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useLocationQuery, useLocationsQuery, type Location } from '@/api/locations';
import { QuickLocationModal } from '@/components/QuickLocationModal/QuickLocationModal';
import { CustomSelectProps } from '@/types/select';
import { AsyncSelect, type CreateOption } from '../AsyncSelect';

interface LocationSelectProps extends CustomSelectProps {
  label?: string;
  placeholder?: string;
  comboboxProps?: React.ComponentProps<typeof AsyncSelect>['comboboxProps'];
}

const SEARCH_LIMIT = 20;

/** Ends the list with a way to add a venue in place (Events page only). */
const createLabel = (search: string) =>
  search ? `+ Add “${search}” as a new location` : '+ Add a new location';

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
  const [newLocationName, setNewLocationName] = useState<string | null>(null);
  const [created, setCreated] = useState<Pick<Location, 'id' | 'name'> | null>(null);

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

    // Shown at once, before the list query refetches with the new venue.
    if (created && created.id === value && !uniqueLocations.has(created.id)) {
      uniqueLocations.set(created.id, created.name);
    }

    return Array.from(uniqueLocations, ([optionValue, optionLabel]) => ({
      value: optionValue,
      label: optionLabel,
    }));
  }, [searchLocations, selectedLocation, created, value]);

  const handleSearchChange = (searchValue: string) => {
    setSearchText(searchValue);
  };

  const isSearching = isFetching || searchText !== debouncedSearchText;

  const createOption: CreateOption = {
    label: createLabel,
    onCreate: (search) => setNewLocationName(search),
  };

  const handleCreated = (location: Location) => {
    setCreated({ id: location.id, name: location.name });
    setNewLocationName(null);
    onChange(location.id);
  };

  return (
    <>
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
        createOption={disabled ? undefined : createOption}
      />
      <QuickLocationModal
        opened={newLocationName !== null}
        initialName={newLocationName ?? ''}
        onClose={() => setNewLocationName(null)}
        onCreated={handleCreated}
      />
    </>
  );
};
