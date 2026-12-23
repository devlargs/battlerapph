import { FC, useCallback, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useEmceeOptionsQuery, useEmceesByIdsQuery, type EmceeOption } from '@/api/emcees';
import { useEmcee } from '@/pages/Emcees/store/useEmcee';
import { CustomSelectProps } from '@/types/select';
import { AsyncSelect } from '../AsyncSelect';

interface EmceeSingleSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string | null) => void;
  label?: string;
  placeholder?: string;
  comboboxProps?: React.ComponentProps<typeof AsyncSelect>['comboboxProps'];
}

export const EmceeSingleSelect: FC<EmceeSingleSelectProps> = ({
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

  const setSelectedEmcees = useEmcee((e) => e.setSelectedEmcees);

  const { data, isFetching } = useEmceeOptionsQuery(debouncedSearchText, 10, {
    enabled: !!debouncedSearchText,
  });

  const searchEmcees = useMemo(() => data ?? [], [data]);

  const missingEmceeIds = useMemo(() => {
    const searchEmceeIds = new Set(searchEmcees.map((emcee) => emcee.id));
    return value && !searchEmceeIds.has(value) ? [value] : [];
  }, [value, searchEmcees]);

  const { data: missingEmceesData, isLoading: isResolvingSelected } = useEmceesByIdsQuery(
    missingEmceeIds,
    {
      enabled: missingEmceeIds.length > 0,
    }
  );

  const missingEmcees = useMemo(() => missingEmceesData ?? [], [missingEmceesData]);

  const emcees = useMemo(() => {
    const allEmcees = [...searchEmcees, ...missingEmcees];
    const uniqueEmcees = new Map<string, EmceeOption>();

    allEmcees.forEach((emcee) => {
      if (!uniqueEmcees.has(emcee.id)) {
        uniqueEmcees.set(emcee.id, emcee);
      }
    });

    return Array.from(uniqueEmcees.values());
  }, [searchEmcees, missingEmcees]);

  const handleChange = useCallback(
    (newValue: string | null) => {
      if (newValue) {
        const selectedEmceeData = emcees.find((emcee) => emcee.id === newValue);
        if (selectedEmceeData) {
          setSelectedEmcees([
            {
              value: selectedEmceeData.id,
              label: selectedEmceeData.alias,
            },
          ]);
        }
      } else {
        setSelectedEmcees([]);
      }
      onChange(newValue);
    },
    [emcees, setSelectedEmcees, onChange]
  );

  const options = emcees.map((emcee) => ({
    value: emcee.id,
    label: emcee.alias,
  }));

  const handleSearchChange = (searchValue: string) => {
    setSearchText(searchValue);
  };

  const isSearching = isFetching || searchText !== debouncedSearchText;

  return (
    <AsyncSelect
      placeholder={placeholder || 'Search and select emcee'}
      label={label || 'Emcee'}
      name={name}
      required={required}
      error={error}
      value={value}
      onChange={handleChange}
      onBlur={onBlur}
      disabled={disabled}
      data={options}
      searchValue={searchText}
      onSearchChange={handleSearchChange}
      comboboxProps={comboboxProps}
      loading={isSearching}
      resolving={isResolvingSelected}
    />
  );
};
