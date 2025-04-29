import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import {
  CreateLocationInput,
  useCreateLocationMutation,
  useGetAllLocationsQuery,
} from '@/graphql/generated/types';
import { useLocation } from '@/store/useLocation';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { isDecimal } from '@/utils/isDecimal';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

// export const isValidGoogleMapsUrl = (url: string): boolean => {
//   try {
//     const parsedUrl = new URL(url);
//     const hostname = parsedUrl.hostname;

//     const isGoogleMapsDomain = hostname === 'www.google.com' || hostname === 'maps.google.com';

//     const isMapsPath = parsedUrl.pathname.startsWith('/maps');

//     if (!(isGoogleMapsDomain && isMapsPath)) return false;

//     const latLngRegex = /@(-?\d+(\.\d+)?),(-?\d+(\.\d+)?)/;

//     return latLngRegex.test(parsedUrl.href);
//   } catch (error) {
//     return false;
//   }
// };

export function LocationFormDrawer() {
  const { mutateAsync: createLocationAsync, isPending: createLocationLoading } =
    useCreateLocationMutation();
  // const { mutateAsync: updateLocationAsync, isPending: updateLocationLoading } =
  //   useUpdateLocationMutation();

  const queryKey = useGetAllLocationsQuery.getKey();
  const opened = useLocation((e) => e.openDrawer);
  const drawerType = useLocation((e) => e.drawerType);
  const reset = useLocation((e) => e.resetLocationStore);
  // const updateLocationFormValues = useLocation((e) => e.updateLocationFormValues);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Location`;

  const values = {
    name: '',
    address: '',
    longitude: '',
    latitude: '',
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

  // const updateLocation = async (input: UpdateLocationInput) => {
  //   try {
  //     const data = await updateLocationAsync({
  //       input,
  //       id: updateLocationFormValues._id,
  //     });
  //     if (data.updateLocation._id === updateLocationFormValues._id) {
  //       queryClient.invalidateQueries({ queryKey });
  //       showSuccessToast('League updated successfully');
  //       onDrawerClose();
  //     }
  //   } catch (ex) {
  //     handleGraphQLError(ex);
  //   }
  // };

  const form = useForm({
    defaultValues: values,
    onSubmit: (values) => {
      const { latitude, longitude } = values.value;

      drawerType === 'create'
        ? createLocation({
            ...values.value,
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
          })
        : null;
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
            data-disabled={createLocationLoading}
            loading={createLocationLoading}
            disabled={createLocationLoading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
