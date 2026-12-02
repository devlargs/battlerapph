import { FC } from 'react';
import { Select, type SelectProps } from '@mantine/core';
import { useGetEventsQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';

type EventSelectProps = CustomSelectProps & {
  comboboxProps?: SelectProps['comboboxProps'];
};

export const EventSelect: FC<EventSelectProps> = ({
  required,
  value,
  onChange,
  onBlur,
  name,
  error,
  disabled,
  comboboxProps,
}) => {
  const { data } = useGetEventsQuery();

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
      comboboxProps={comboboxProps}
    />
  );
};
