import { FC } from 'react';
import { CheckIcon, Group, Select, Text, type SelectProps } from '@mantine/core';
import { useEventsQuery } from '@/api/events';
import { ImageThumbPreview } from '@/components/ImageThumbPreview/ImageThumbPreview';
import { CustomSelectProps } from '@/types/select';

type EventSelectProps = CustomSelectProps & {
  comboboxProps?: SelectProps['comboboxProps'];
  /** Lists events by event date, latest first, instead of A to Z. */
  newestFirst?: boolean;
  /** Shows the picked event's small picture in the field. Off where the whole poster is on screen. */
  pictureInField?: boolean;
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
  pictureInField = true,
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

  const events = new Map(data?.items.map((event) => [event.id, event]));
  const selected = events.get(value);

  const renderOption: SelectProps['renderOption'] = ({ option, checked }) => {
    const event = events.get(option.value);
    return (
      <Group gap="xs" wrap="nowrap" flex={1} miw={0}>
        <Group w={24} h={24} flex="none">
          {event?.image && <ImageThumbPreview src={event.image} thumbSrc={event.cardImage} />}
        </Group>
        <Text span inherit flex={1} miw={0}>
          {option.label}
        </Text>
        {checked && <CheckIcon size={12} style={{ flex: 'none' }} />}
      </Group>
    );
  };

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
      renderOption={renderOption}
      leftSection={
        pictureInField &&
        selected?.image && (
          <ImageThumbPreview
            key={selected.id}
            src={selected.image}
            thumbSrc={selected.cardImage}
            label={`Picture of ${selected.name}`}
          />
        )
      }
      leftSectionPointerEvents="all"
    />
  );
};
