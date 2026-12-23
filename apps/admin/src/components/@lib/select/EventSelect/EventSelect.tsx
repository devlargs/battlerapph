import { FC } from 'react';
import { Select, type SelectProps } from '@mantine/core';
import { useEventsQuery } from '@/api/events';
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
  const { data } = useEventsQuery({ limit: 1000, sortBy: 'name', sortOrder: 'asc' });

  const options =
    data?.items.map((event) => ({
      value: event.id,
      label: event.name,
    })) ?? [];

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
      searchable
      disabled={disabled}
      comboboxProps={comboboxProps}
    />
  );
};
