import { FC, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useGetEmceesQuery } from '@/graphql/generated/types';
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

  // Fetch emcees data with search filter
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

  // Transform emcees to options format
  const options = emcees.map((emcee) => ({
    value: emcee._id,
    label: emcee.alias,
  }));

  const handleSearchChange = (searchValue: string) => {
    setSearchText(searchValue);
  };

  return (
    <AsyncMultiSelect
      placeholder="Select emcees"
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
