import { useMemo } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import {
  CreateLocationInput,
  UpdateLocationInput,
  useCreateLocationMutation,
  useGetAllLocationsQuery,
  useUpdateLocationMutation,
} from '@/graphql/generated/types';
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

  const queryKey = useGetAllLocationsQuery.getKey();
  const opened = useLocation((e) => e.openDrawer);
  const drawerType = useLocation((e) => e.drawerType);
  const reset = useLocation((e) => e.resetLocationStore);
  const updateLocationFormValues = useLocation((e) => e.updateLocationFormValues);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Location`;

  const values = useMemo(() => {
    const { name, address, longitude, latitude } = updateLocationFormValues;
    const isUpdate = drawerType === 'update';

    return {
      name: isUpdate ? (name ?? '') : '',
      address: isUpdate ? (address ?? '') : '',
      longitude: isUpdate ? (longitude ?? '') : '',
      latitude: isUpdate ? (latitude ?? '') : '',
    };
  }, [updateLocationFormValues, drawerType]);

  const createLocation = async (input: CreateLocationInput) => {
    try {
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

          <Button
            type="submit"
            data-disabled={createLocationLoading || updateLocationLoading}
            loading={createLocationLoading || updateLocationLoading}
            disabled={createLocationLoading || updateLocationLoading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
