import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import { useSaveFounder } from '@/api/founders';
import ImageSource from '@/components/ImageSource';
import type { UploadedImage } from '@/lib/images';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useFounder } from '../store/useFounder';

type FounderFormValues = {
  alias: string;
  firstName: string;
  lastName: string;
  imageSource: string;
  facebook: string;
  instagram: string;
  twitter: string;
  website: string;
};

export function FounderFormDrawer() {
  const { mutateAsync: saveFounderAsync, isPending: isSaving } = useSaveFounder();

  const opened = useFounder((e) => e.openDrawer);
  const drawerType = useFounder((e) => e.drawerType);
  const reset = useFounder((e) => e.resetFounderStore);
  const updateFounderFormValues = useFounder((e) => e.updateFounderFormValues);
  const setPage = useFounder((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Founder`;
  const isSubmitting = isSaving;

  const getInitialValues = (): FounderFormValues => {
    if (drawerType === 'create') {
      return {
        alias: '',
        firstName: '',
        lastName: '',
        imageSource: '',
        facebook: '',
        instagram: '',
        twitter: '',
        website: '',
      };
    }
    return {
      alias: updateFounderFormValues?.alias ?? '',
      firstName: updateFounderFormValues?.firstName ?? '',
      lastName: updateFounderFormValues?.lastName ?? '',
      imageSource: updateFounderFormValues?.imageSource ?? '',
      facebook: updateFounderFormValues?.facebook ?? '',
      instagram: updateFounderFormValues?.instagram ?? '',
      twitter: updateFounderFormValues?.twitter ?? '',
      website: updateFounderFormValues?.website ?? '',
    };
  };

  const createFounder = async ({ imageSource, ...input }: FounderFormValues) => {
    await saveFounderAsync(
      { input, image: { imageSource, uploaded: uploadedImage } },
      {
        onSuccess: () => {
          setPage(1);
          showSuccessToast('Founder created successfully');
          onDrawerClose();
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const updateFounder = async (input: FounderFormValues) => {
    const initialValues = getInitialValues();
    const { imageSource, ...changedFields } = getChangedFields(input, initialValues);

    if (Object.keys(changedFields).length === 0 && imageSource === undefined && !uploadedImage) {
      showInfoToast('No changes detected');
      return;
    }

    await saveFounderAsync(
      {
        id: updateFounderFormValues.id,
        input: changedFields,
        image: {
          imageSource: input.imageSource,
          previousImageSource: initialValues.imageSource,
          uploaded: uploadedImage,
        },
        currentName: initialValues.alias,
        currentImage: updateFounderFormValues.image,
      },
      {
        onSuccess: () => {
          showSuccessToast('Founder updated successfully');
          onDrawerClose();
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      const { alias, firstName, lastName, imageSource, facebook, instagram, twitter, website } =
        values.value;

      if (drawerType === 'create') {
        createFounder({
          alias,
          firstName,
          lastName,
          imageSource,
          facebook,
          instagram,
          twitter,
          website,
        });
      } else {
        updateFounder({
          alias,
          firstName,
          lastName,
          imageSource,
          facebook,
          instagram,
          twitter,
          website,
        });
      }
    },
  });

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, updateFounderFormValues]);

  const onDrawerClose = () => {
    reset();
    setUploadedImage(null);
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
            name="alias"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Alias"
                required
                description="The founder's alias or stage name"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="firstName"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="First Name"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="lastName"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Last Name"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="imageSource"
            children={(field) => (
              <ImageSource
                isSubmitting={isSubmitting}
                field={field}
                folder="founder"
                getName={() => form.getFieldValue('alias')}
                onUpload={setUploadedImage}
              />
            )}
          />

          <form.Field
            name="facebook"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Facebook Profile URL"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="instagram"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Instagram Profile URL"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="twitter"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Twitter/X Profile URL"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="website"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Website URL"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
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
