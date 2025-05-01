import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, Select, TextInput } from '@mantine/core';
import { FileWithPath } from '@mantine/dropzone';
import { ImageUpload } from '@/components/ImageUpload/ImageUpload';
import {
  CreateEventInput,
  UpdateEventInput,
  useCreateEventMutation,
  useGetAllEventsQuery,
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
              />
            )}
          />

          <form.Field
            name="league"
            children={(field) => (
              <Select
                label="League"
                required
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value ?? '')}
                data={[
                  { value: 'league1', label: 'League 1' },
                  { value: 'league2', label: 'League 2' },
                ]}
              />
            )}
          />

          <form.Field
            name="location"
            children={(field) => (
              <Select
                label="Location"
                required
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value ?? '')}
                data={[
                  { value: 'location1', label: 'Location 1' },
                  { value: 'location2', label: 'Location 2' },
                ]}
              />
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
