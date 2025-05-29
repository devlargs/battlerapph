import { FC } from 'react';
import { Select } from '@mantine/core';
import { useGetAllLocationsQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';

export const LocationSelect: FC<CustomSelectProps> = ({
  name,
  value,
  onBlur,
  onChange,
  error,
  required,
  disabled,
}) => {
  const { data } = useGetAllLocationsQuery();

  const options =
    data?.locations.edges.map((edge) => ({
      value: edge.node._id,
      label: edge.node.name,
    })) || [];

  return (
    <Select
      label="Location"
      placeholder="Select a location"
      required={required}
      id={name}
      name={name}
      value={value}
      onBlur={onBlur}
      onChange={onChange}
      data={options}
      error={error}
      disabled={disabled}
    />
  );
};
