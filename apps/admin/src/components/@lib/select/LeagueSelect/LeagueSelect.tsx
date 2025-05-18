import { FC } from 'react';
import { Select } from '@mantine/core';
import { useGetAllLeaguesQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';

export const LeagueSelect: FC<CustomSelectProps> = ({
  required,
  error,
  value,
  onChange,
  onBlur,
  name,
  disabled,
}) => {
  const { data } = useGetAllLeaguesQuery();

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
    />
  );
};
