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
import { validateUrl } from '@/utils/validateUrl';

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

  const values = {
    name: updateLocationFormValues?.name ?? '',
    address: updateLocationFormValues?.address ?? '',
    longitude: updateLocationFormValues?.longitude?.toString() ?? '',
    latitude: updateLocationFormValues?.latitude?.toString() ?? '',
    image_source: updateLocationFormValues?.image_source ?? '',
  };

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
      const { latitude, longitude, address, name, image_source } = values.value;

      (drawerType === 'create' ? createLocation : updateLocation)({
        name,
        address,
        latitude: +latitude,
        longitude: +longitude,
        image_source,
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

          <form.Field
            name="image_source"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <TextInput
                label="Image Source"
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
