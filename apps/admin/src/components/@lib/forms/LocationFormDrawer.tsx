import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import { FileWithPath } from '@mantine/dropzone';
import { ImageUpload } from '@/components/ImageUpload/ImageUpload';
import {
  CreateLocationInput,
  UpdateLocationInput,
  useCreateLocationMutation,
  useGetAllLocationsQuery,
  useUpdateLocationMutation,
} from '@/graphql/generated/types';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useLocation } from '@/store/useLocation';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { isDecimal } from '@/utils/isDecimal';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function LocationFormDrawer() {
  const { mutateAsync: createLocationAsync, isPending: createLocationLoading } =
    useCreateLocationMutation();
  const { mutateAsync: updateLocationAsync, isPending: updateLocationLoading } =
    useUpdateLocationMutation();
  const { mutateAsync: uploadFileAsync, isPending: isUploading } = useFileUpload();

  const queryKey = useGetAllLocationsQuery.getKey();
  const opened = useLocation((e) => e.openDrawer);
  const drawerType = useLocation((e) => e.drawerType);
  const reset = useLocation((e) => e.resetLocationStore);
  const updateLocationFormValues = useLocation((e) => e.updateLocationFormValues);

  const [files, setFiles] = useState<FileWithPath[]>([]);
  const [existingImage, setExistingImage] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (updateLocationFormValues?.image) {
      setExistingImage(updateLocationFormValues.image);
    }
  }, [updateLocationFormValues]);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Location`;

  const values = {
    name: updateLocationFormValues?.name ?? '',
    address: updateLocationFormValues?.address ?? '',
    longitude: updateLocationFormValues?.longitude?.toString() ?? '',
    latitude: updateLocationFormValues?.latitude?.toString() ?? '',
  };

  const createLocation = async (input: CreateLocationInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'location', filename: input.name },
        });
        input.image = uploadResult.image;
        input.image_blur_hash = uploadResult.image_blur_hash;
      }

      const data = await createLocationAsync({ input });

      if (data.createLocation._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('Location created successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const updateLocation = async (input: UpdateLocationInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'location', filename: input.name! },
        });
        input.image = uploadResult.image;
        input.image_blur_hash = uploadResult.image_blur_hash;
      } else if (!existingImage) {
        input.image = null;
        input.image_blur_hash = null;
      }

      const data = await updateLocationAsync({
        input,
        id: updateLocationFormValues._id,
      });

      if (data.updateLocation._id === updateLocationFormValues._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('Location updated successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const form = useForm({
    defaultValues: values,
    onSubmit: (values) => {
      const { latitude, longitude, address, name } = values.value;

      (drawerType === 'create' ? createLocation : updateLocation)({
        name,
        address,
        latitude: +latitude,
        longitude: +longitude,
      });
    },
  });

  const onDrawerClose = () => {
    reset();
    form.reset();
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
            name="address"
            children={(field) => (
              <TextInput
                label="Address"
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
            name="latitude"
            children={(field) => {
              return (
                <TextInput
                  label="Latitude"
                  required
                  description=""
                  id={field.name}
                  name={field.name}
                  value={field.state.value ?? ''}
                  onBlur={field.handleBlur}
                  onChange={(e) => isDecimal(e.target.value) && field.handleChange(e.target.value)}
                />
              );
            }}
          />

          <form.Field
            name="longitude"
            children={(field) => (
              <TextInput
                label="Longitude"
                required
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => isDecimal(e.target.value) && field.handleChange(e.target.value)}
              />
            )}
          />

          <ImageUpload
            onFilesChange={setFiles}
            onExistingImageChange={setExistingImage}
            existingImage={existingImage}
            label="Drop Location Image Here"
          />

          <Button
            type="submit"
            data-disabled={createLocationLoading || updateLocationLoading || isUploading}
            loading={createLocationLoading || updateLocationLoading || isUploading}
            disabled={createLocationLoading || updateLocationLoading || isUploading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
