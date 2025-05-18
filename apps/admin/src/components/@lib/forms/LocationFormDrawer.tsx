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
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { validateUrl } from '@/utils/validateUrl';
import { ProvinceSelect } from '../select/ProvinceSelect/ProvinceSelect';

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
  const isSubmitting = createLocationLoading || updateLocationLoading;

  const values = {
    name: updateLocationFormValues?.name ?? '',
    address: updateLocationFormValues?.address ?? '',
    image_source: updateLocationFormValues?.image_source ?? '',
    phone: updateLocationFormValues?.phone ?? '',
    email: updateLocationFormValues?.email ?? '',
    google_embed_url: updateLocationFormValues?.google_embed_url ?? '',
    province: updateLocationFormValues?.province ?? '',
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
      const { address, name, image_source, phone, email, google_embed_url, province } =
        values.value;

      (drawerType === 'create' ? createLocation : updateLocation)({
        name,
        address,
        image_source,
        phone,
        email,
        google_embed_url,
        province,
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
                disabled={isSubmitting}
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
                disabled={isSubmitting}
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
            name="google_embed_url"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Google Embed URL"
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
            name="phone"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Phone"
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
            name="email"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Email"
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
            name="image_source"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Image Source"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="province"
            children={(field) => (
              <ProvinceSelect
                disabled={isSubmitting}
                name={field.name}
                value={field.state.value ?? []}
                onChange={(value) => field.handleChange(value!)}
                onBlur={field.handleBlur}
                required
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <Button
            type="submit"
            data-disabled={isSubmitting}
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
