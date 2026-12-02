import { FC } from 'react';
import { Select, type SelectProps } from '@mantine/core';
import { useGetLeaguesQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';

type LeagueSelectProps = CustomSelectProps & {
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
  comboboxProps,
}) => {
  const { data } = useGetLeaguesQuery();

  const options =
    data?.leagues.edges.map((edge) => ({
      value: edge.node._id,
      label: edge.node.name,
    })) || [];

  return (
    <Select
      id={name}
      name={name}
      label="League"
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
