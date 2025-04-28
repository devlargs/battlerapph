import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import { UpdateLocationInput, useCreateLocationMutation } from '@/graphql/generated/types';
import { useLocation } from '@/store/useLocation';
import { validateFloat } from '@/utils/validateFloat';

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
  // const { mutateAsync: createLocationAsync, isPending: createLocationLoading } =
  useCreateLocationMutation();
  // const { mutateAsync: updateLocationAsync, isPending: updateLocationLoading } =
  //   useUpdateLocationMutation();

  // const queryKey = useGetAllLocationsQuery.getKey();
  const opened = useLocation((e) => e.openDrawer);
  const drawerType = useLocation((e) => e.drawerType);
  const reset = useLocation((e) => e.resetLocationStore);
  // const updateLocationFormValues = useLocation((e) => e.updateLocationFormValues);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Location`;

  const values: UpdateLocationInput = {
    name: '',
    address: '',
    longitude: 0,
    latitude: 0,
  };

  // const createLocation = async (input: CreateLocationInput) => {
  //   try {
  //     const data = await createLocationAsync({ input });
  //     if (data.createLocation._id) {
  //       queryClient.invalidateQueries({ queryKey });
  //       showSuccessToast('Location created successfully');
  //       onDrawerClose();
  //     }
  //   } catch (ex) {
  //     handleGraphQLError(ex);
  //   }
  // };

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
    onSubmit: () => {
      // const { latitude, longitude } = values.value;
      // console.log(values.value);
      // createLocation({
      //   ...values.value,
      //   latitude: parseFloat(latitude),
      //   longitude: parseFloat(longitude),
      // });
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
            validators={{ onChange: ({ value }) => validateFloat(value) }}
            children={(field) => {
              return (
                <TextInput
                  label="Latitude"
                  required
                  description=""
                  id={field.name}
                  name={field.name}
                  value={field.state.value ?? 0}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(+e.target.value)}
                  error={field.state.meta.errors?.[0]}
                />
              );
            }}
          />

          <form.Field
            name="longitude"
            validators={{ onChange: ({ value }) => validateFloat(value) }}
            children={(field) => (
              <TextInput
                label="Longitude"
                required
                description=""
                id={field.name}
                name={field.name}
                value={+(field.state.value ?? 0)}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(+e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <Button
            type="submit"
            // data-disabled={createLeagueLoading || updateLeagueLoading}
            // loading={createLeagueLoading || updateLeagueLoading}
            // disabled={createLeagueLoading || updateLeagueLoading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
