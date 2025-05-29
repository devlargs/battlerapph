import { FC } from 'react';
import { Select } from '@mantine/core';
import { useGetAllEventsQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';

export const EventSelect: FC<CustomSelectProps> = ({
  required,
  value,
  onChange,
  onBlur,
  name,
  error,
  disabled,
}) => {
  const { data } = useGetAllEventsQuery();

  const options =
    data?.events.edges.map((edge) => ({
      value: edge.node._id,
      label: edge.node.name,
    })) || [];

  return (
    <Select
      id={name}
      placeholder="Select an event"
      name={name}
      label="Event"
      required={required}
      description=""
      data={options}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      error={error}
      disabled={disabled}
    />
  );
};
