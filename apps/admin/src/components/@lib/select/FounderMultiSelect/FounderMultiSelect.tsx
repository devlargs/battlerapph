import { FC, useCallback, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useGetFoundersQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';
import { AsyncMultiSelect } from '../AsyncMultiSelect';

interface FounderMultiSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string[];
  onChange: (value: string[]) => void;
}

export const FounderMultiSelect: FC<FounderMultiSelectProps> = ({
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

  const { data: searchData, isFetching } = useGetFoundersQuery(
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

  const { data: initialData } = useGetFoundersQuery(
    {
      filters: {
        limit: 100,
      },
    },
    {
      enabled: value.length > 0 && !debouncedSearchText,
    }
  );

  const searchFounders = searchData?.founders.edges.map((edge) => edge.node) || [];
  const initialFounders = initialData?.founders.edges.map((edge) => edge.node) || [];

  const founders = useMemo(() => {
    const allFounders = [...searchFounders, ...initialFounders];
    const uniqueFounders = new Map();

    allFounders.forEach((founder) => {
      if (!uniqueFounders.has(founder._id)) {
        uniqueFounders.set(founder._id, founder);
      }
    });

    return Array.from(uniqueFounders.values());
  }, [searchFounders, initialFounders]);

  const handleChange = useCallback(
    (newValue: string[]) => {
      onChange(newValue);
    },
    [onChange]
  );

  const options = founders.map((founder) => ({
    value: founder._id,
    label: founder.alias,
  }));

  const handleSearchChange = (searchValue: string) => {
    setSearchText(searchValue);
  };

  const isSearching = isFetching || searchText !== debouncedSearchText;

  return (
    <AsyncMultiSelect
      placeholder="Search and select founders"
      label="Founder"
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
      loading={isSearching}
    />
  );
};
