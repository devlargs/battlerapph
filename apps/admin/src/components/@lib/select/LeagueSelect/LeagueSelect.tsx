import { FC } from 'react';
import { Select, type SelectProps } from '@mantine/core';
import { useLeaguesQuery } from '@/api/leagues';
import { CustomSelectProps } from '@/types/select';

type LeagueSelectProps = CustomSelectProps & {
  description?: string;
  comboboxProps?: SelectProps['comboboxProps'];
};

export const LeagueSelect: FC<LeagueSelectProps> = ({
  required,
  error,
  value,
  onChange,
  onBlur,
  name,
  disabled,
  description,
  comboboxProps,
}) => {
  const { data } = useLeaguesQuery({ limit: 1000, sortBy: 'name', sortOrder: 'asc' });

  const options =
    data?.items.map((league) => ({
      value: league.id,
      label: league.name,
    })) ?? [];

  return (
    <Select
      id={name}
      name={name}
      label="League"
      description={description}
      placeholder="Select a league"
      data={options}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      error={error}
      required={required}
      disabled={disabled}
      comboboxProps={comboboxProps}
    />
  );
};
