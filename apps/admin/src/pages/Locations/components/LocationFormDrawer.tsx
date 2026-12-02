import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { generateSlug } from 'largs-utils';
import { Button, Drawer, Flex, Switch, TextInput } from '@mantine/core';
import { useSaveLocation } from '@/api/locations';
import { ProvinceSelect } from '@/components/@lib/select/ProvinceSelect/ProvinceSelect';
import ImageSource from '@/components/ImageSource';
import type { UploadedImage } from '@/lib/images';
import { extractGoogleEmbedUrl } from '@/utils/extractGoogleEmbedUrl';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { validateNotAllowed } from '@/utils/validateNotAllowed';
import { validateUrl } from '@/utils/validateUrl';
import { useLocation } from '../store/useLocation';

export function LocationFormDrawer() {
  const { mutateAsync: saveLocationAsync, isPending: isSaving } = useSaveLocation();

  const opened = useLocation((e) => e.openDrawer);
  const drawerType = useLocation((e) => e.drawerType);
  const reset = useLocation((e) => e.resetLocationStore);
  const updateLocationFormValues = useLocation((e) => e.updateLocationFormValues);
  const setPage = useLocation((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Location`;
  const isSubmitting = isSaving;

  const values = {
    name: updateLocationFormValues?.name ?? '',
    address: updateLocationFormValues?.address ?? '',
    imageSource: updateLocationFormValues?.imageSource ?? '',
    phone: updateLocationFormValues?.phone ?? '',
    email: updateLocationFormValues?.email ?? '',
    googleEmbedUrl: updateLocationFormValues?.googleEmbedUrl ?? '',
    province: updateLocationFormValues?.province ?? '',
    isComplete: updateLocationFormValues?.isComplete ?? false,
  };

  type LocationFormValues = typeof values;

  const createLocation = async ({ imageSource, ...input }: LocationFormValues) => {
    await saveLocationAsync(
      { input, image: { imageSource, uploaded: uploadedImage } },
      {
        onSuccess: async () => {
          setPage(1);
          showSuccessToast('Location created successfully');
          onDrawerClose();
          await revalidateWebsite(['/', '/locations']);
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const updateLocation = async (input: LocationFormValues) => {
    const initialValues = values;
    const { imageSource, ...changedFields } = getChangedFields(input, initialValues);

    if (Object.keys(changedFields).length === 0 && imageSource === undefined && !uploadedImage) {
      showInfoToast('No changes detected');
      return;
    }

    const nameHasNotChanged = !('name' in changedFields);
    const revalidatePaths = ['/', '/locations'];

    if (nameHasNotChanged && initialValues.name) {
      const slug = generateSlug(initialValues.name);
      revalidatePaths.push(`/locations/${slug}`);
    }

    await saveLocationAsync(
      {
        id: updateLocationFormValues.id,
        input: changedFields,
        image: {
          imageSource: input.imageSource,
          previousImageSource: initialValues.imageSource,
          uploaded: uploadedImage,
        },
        currentName: initialValues.name,
        currentImage: updateLocationFormValues.image,
      },
      {
        onSuccess: async () => {
          setPage(1);
          showSuccessToast('Location updated successfully');
          onDrawerClose();
          await revalidateWebsite(revalidatePaths);
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const form = useForm({
    defaultValues: values,
    onSubmit: (values) => {
      const { address, name, imageSource, phone, email, googleEmbedUrl, province, isComplete } =
        values.value;

      (drawerType === 'create' ? createLocation : updateLocation)({
        name,
        address,
        imageSource,
        phone,
        email,
        googleEmbedUrl,
        province,
        isComplete,
      });
    },
  });

  const onDrawerClose = () => {
    reset();
    setUploadedImage(null);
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
            name="googleEmbedUrl"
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
                onChange={(e) => field.handleChange(extractGoogleEmbedUrl(e.target.value))}
              />
            )}
          />

          <form.Field
            name="phone"
            validators={{
              onChange: ({ value }) => validateNotAllowed(value),
            }}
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
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="email"
            validators={{
              onChange: ({ value }) => validateNotAllowed(value),
            }}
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
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="imageSource"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <ImageSource
                isSubmitting={isSubmitting}
                field={field}
                folder="location"
                onUpload={setUploadedImage}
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

          <form.Field
            name="isComplete"
            children={(field) => (
              <Switch
                disabled={isSubmitting}
                label="Complete"
                description="Mark this location as complete"
                id={field.name}
                name={field.name}
                checked={field.state.value ?? false}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.currentTarget.checked)}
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
