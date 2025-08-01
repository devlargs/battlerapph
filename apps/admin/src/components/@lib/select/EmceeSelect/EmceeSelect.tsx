import { FC, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useGetEmceesByIdQuery, useGetEmceesQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';
import { AsyncMultiSelect } from '../AsyncMultiSelect';

interface EmceeSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string[];
  onChange: (value: string[]) => void;
}

export const EmceeSelect: FC<EmceeSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
}) => {
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebouncedValue(searchText, 300);

  const { data } = useGetEmceesQuery(
    {
      filters: debouncedSearchText
        ? {
            alias: {
              contains: debouncedSearchText,
            },
          }
        : undefined,
    },
    {
      enabled: !!debouncedSearchText,
    }
  );

  const searchEmcees = data?.emcees.edges.map((edge) => edge.node) || [];

  const missingEmceeIds = useMemo(() => {
    const searchEmceeIds = new Set(searchEmcees.map((emcee) => emcee._id));
    return value.filter((id) => !searchEmceeIds.has(id));
  }, [value, searchEmcees]);

  const { data: missingEmceesData } = useGetEmceesByIdQuery(
    { ids: missingEmceeIds },
    {
      enabled: missingEmceeIds.length > 0,
    }
  );

  const missingEmcees = missingEmceesData?.getEmceesById || [];

  const emcees = useMemo(() => {
    const allEmcees = [...searchEmcees, ...missingEmcees];
    const uniqueEmcees = new Map();

    allEmcees.forEach((emcee) => {
      if (!uniqueEmcees.has(emcee._id)) {
        uniqueEmcees.set(emcee._id, emcee);
      }
    });

    return Array.from(uniqueEmcees.values());
  }, [searchEmcees, missingEmcees]);

  const options = emcees.map((emcee) => ({
    value: emcee._id,
    label: emcee.alias,
  }));

  const handleSearchChange = (searchValue: string) => {
    setSearchText(searchValue);
  };

  return (
    <AsyncMultiSelect
      placeholder="Search and select emcees"
      label="Emcee"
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
    />
  );
};
