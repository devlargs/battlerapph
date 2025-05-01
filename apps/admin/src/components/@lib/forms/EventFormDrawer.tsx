import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, Input, Select, TextInput } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { FileWithPath } from '@mantine/dropzone';
import { ImageUpload } from '@/components/ImageUpload/ImageUpload';
import { DATE_FORMAT } from '@/constants/formats';
import {
  CreateEventInput,
  UpdateEventInput,
  useCreateEventMutation,
  useGetAllEventsQuery,
  useGetAllLeaguesQuery,
  useGetAllLocationsQuery,
  useUpdateEventMutation,
} from '@/graphql/generated/types';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useEvent } from '@/store/useEvent';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function EventFormDrawer() {
  const { mutateAsync: createEventAsync, isPending: createEventLoading } = useCreateEventMutation();
  const { mutateAsync: updateEventAsync, isPending: updateEventLoading } = useUpdateEventMutation();
  const { mutateAsync: uploadFileAsync, isPending: isUploading } = useFileUpload();

  const queryKey = useGetAllEventsQuery.getKey();
  const opened = useEvent((e) => e.openDrawer);
  const drawerType = useEvent((e) => e.drawerType);
  const reset = useEvent((e) => e.resetEventStore);
  const updateEventFormValues = useEvent((e) => e.updateEventFormValues);

  const [files, setFiles] = useState<FileWithPath[]>([]);
  const [existingImage, setExistingImage] = useState<string | undefined>(undefined);

  const { data: leaguesData } = useGetAllLeaguesQuery();
  const { data: locationsData } = useGetAllLocationsQuery();

  const leagueOptions =
    leaguesData?.leagues.edges.map((edge) => ({
      value: edge.node._id,
      label: edge.node.name,
    })) || [];

  const locationOptions =
    locationsData?.locations.edges.map((edge) => ({
      value: edge.node._id,
      label: edge.node.name,
    })) || [];

  useEffect(() => {
    if (updateEventFormValues?.image) {
      setExistingImage(updateEventFormValues.image);
    }
  }, [updateEventFormValues]);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Event`;

  const getInitialValues = () => {
    if (drawerType === 'create') {
      return {
        name: '',
        date: [],
        league: '',
        location: '',
      };
    }
    return {
      name: updateEventFormValues?.name ?? '',
      date: updateEventFormValues?.date ?? [],
      league: updateEventFormValues?.league ?? '',
      location: updateEventFormValues?.location ?? '',
    };
  };

  const createEvent = async (input: CreateEventInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'event' },
        });
        input.image = uploadResult.image;
        input.image_blur_hash = uploadResult.image_blur_hash;
      }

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
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'event' },
        });
        input.image = uploadResult.image;
        input.image_blur_hash = uploadResult.image_blur_hash;
      } else if (!existingImage) {
        input.image = null;
        input.image_blur_hash = null;
      }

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
      const { name, date, league, location } = values.value;

      if (drawerType === 'create') {
        createEvent({
          name,
          date,
          league,
          location,
        });
      } else {
        updateEvent({
          name,
          date,
          league,
          location,
        });
      }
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
    setFiles([]);
    setExistingImage(undefined);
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
              <Select
                label="League"
                placeholder="Select a league"
                data={leagueOptions}
                value={field.state.value ?? ''}
                onChange={(value) => field.handleChange(value ?? '')}
                onBlur={field.handleBlur}
                error={field.state.meta.errors?.[0]}
                required
              />
            )}
          />

          <form.Field
            name="location"
            validators={{
              onChange: ({ value }) => (!value ? 'Location is required' : ''),
            }}
            children={(field) => (
              <Select
                label="Location"
                placeholder="Select a location"
                required
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value ?? '')}
                data={locationOptions}
                error={field.state.meta.errors?.[0]}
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
                    type="multiple"
                    value={field.state.value ?? []}
                    onChange={(value: Date[]) => field.handleChange(value)}
                    onBlur={field.handleBlur}
                    style={{ justifyContent: 'center' }}
                  />
                  {field.state.value && field.state.value.length > 0 && (
                    // TODO - remove inline style
                    <div style={{ fontSize: '14px', marginTop: '10px' }}>
                      <span style={{ fontWeight: 'bold' }}>Selected Date(s):</span>{' '}
                      <span>
                        {field.state.value
                          .map((date: Date) => dayjs(date).format(DATE_FORMAT))
                          .join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              </Input.Wrapper>
            )}
          />

          <ImageUpload
            onFilesChange={setFiles}
            onExistingImageChange={setExistingImage}
            existingImage={existingImage}
            label="Drop Event Image Here"
          />

          <Button
            type="submit"
            data-disabled={createEventLoading || updateEventLoading || isUploading}
            loading={createEventLoading || updateEventLoading || isUploading}
            disabled={createEventLoading || updateEventLoading || isUploading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
