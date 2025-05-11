import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, Input, TextInput } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { LeagueSelect } from '@/components/@lib/select/LeagueSelect/LeagueSelect';
import { LocationSelect } from '@/components/@lib/select/LocationSelect/LocationSelect';
import { DATE_FORMAT } from '@/constants/formats';
import {
  CreateEventInput,
  UpdateEventInput,
  useCreateEventMutation,
  useGetAllEventsQuery,
  useUpdateEventMutation,
} from '@/graphql/generated/types';
import { useEvent } from '@/store/useEvent';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { validateUrl } from '@/utils/validateUrl';

export function EventFormDrawer() {
  const { mutateAsync: createEventAsync, isPending: createEventLoading } = useCreateEventMutation();
  const { mutateAsync: updateEventAsync, isPending: updateEventLoading } = useUpdateEventMutation();

  const queryKey = useGetAllEventsQuery.getKey();
  const opened = useEvent((e) => e.openDrawer);
  const drawerType = useEvent((e) => e.drawerType);
  const reset = useEvent((e) => e.resetEventStore);
  const updateEventFormValues = useEvent((e) => e.updateEventFormValues);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Event`;

  const getInitialValues = () => {
    if (drawerType === 'create') {
      return {
        name: '',
        date: '',
        league: '',
        location: '',
        image_source: '',
      };
    }
    return {
      name: updateEventFormValues?.name ?? '',
      date: updateEventFormValues?.date ?? [],
      league: updateEventFormValues?.league ?? '',
      location: updateEventFormValues?.location ?? '',
      image_source: updateEventFormValues?.image_source ?? '',
    };
  };

  const createEvent = async (input: CreateEventInput) => {
    try {
      const data = await createEventAsync({ input });

      if (data.createEvent._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('Event created successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const updateEvent = async (input: UpdateEventInput) => {
    try {
      const data = await updateEventAsync({
        input,
        id: updateEventFormValues._id,
      });

      if (data.updateEvent._id === updateEventFormValues._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('Event updated successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      const { name, date, league, location, image_source } = values.value;

      (drawerType === 'create' ? createEvent : updateEvent)({
        name,
        date,
        league,
        location,
        image_source,
      });
    },
  });

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, updateEventFormValues]);

  const onDrawerClose = () => {
    reset();
    form.reset(getInitialValues());
  };

  return (
    <Drawer opened={opened} onClose={onDrawerClose} title={drawerTitle} position="right">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <Flex direction="column" gap="md">
          <form.Field
            name="name"
            validators={{
              onChange: ({ value }) => (!value ? 'Name is required' : ''),
            }}
            children={(field) => (
              <TextInput
                label="Name"
                required
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="league"
            validators={{
              onChange: ({ value }) => (!value ? 'League is required' : ''),
            }}
            children={(field) => (
              <LeagueSelect
                name={field.name}
                required
                error={field.state.meta.errors?.[0]}
                value={field.state.value ?? ''}
                onChange={(value) => field.handleChange(value ?? '')}
                onBlur={field.handleBlur}
              />
            )}
          />

          <form.Field
            name="location"
            validators={{
              onChange: ({ value }) => (!value ? 'Location is required' : ''),
            }}
            children={(field) => (
              <LocationSelect
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value ?? '')}
                error={field.state.meta.errors?.[0]}
                required
              />
            )}
          />

          <form.Field
            name="date"
            validators={{
              onChange: ({ value }) =>
                !value || value.length === 0 ? 'At least one date is required' : '',
            }}
            children={(field) => (
              <Input.Wrapper label="Event Dates" required error={field.state.meta.errors?.[0]}>
                <div className="flex items-center gap-2">
                  <DatePicker
                    value={field.state.value ?? ''}
                    onChange={(value: Date | null) => field.handleChange(value)}
                    onBlur={field.handleBlur}
                  />
                  {field.state.value && (
                    // TODO - remove inline style
                    <div style={{ fontSize: '14px', marginTop: '10px' }}>
                      <span style={{ fontWeight: 'bold' }}>Selected Date:</span>{' '}
                      <span>
                        {field.state.value && dayjs(field.state.value).format(DATE_FORMAT)}
                      </span>
                    </div>
                  )}
                </div>
              </Input.Wrapper>
            )}
          />

          <form.Field
            name="image_source"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <TextInput
                label="Image Source"
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <Button
            type="submit"
            data-disabled={createEventLoading || updateEventLoading}
            loading={createEventLoading || updateEventLoading}
            disabled={createEventLoading || updateEventLoading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
