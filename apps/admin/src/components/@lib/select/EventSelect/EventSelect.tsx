import { FC } from 'react';
import { Select, type SelectProps } from '@mantine/core';
import { useEventsQuery } from '@/api/events';
import { CustomSelectProps } from '@/types/select';

type EventSelectProps = CustomSelectProps & {
  comboboxProps?: SelectProps['comboboxProps'];
  /** Lists events by event date, latest first, instead of A to Z. */
  newestFirst?: boolean;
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
  newestFirst = false,
}) => {
  const { data } = useEventsQuery({
    limit: 1000,
    sortBy: newestFirst ? 'date' : 'name',
    sortOrder: newestFirst ? 'desc' : 'asc',
  });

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
