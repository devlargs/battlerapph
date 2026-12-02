import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { generateSlug, isValidHttpUrl } from 'largs-utils';
import { Button, Drawer, Flex, Switch, Textarea, TextInput } from '@mantine/core';
import { useSaveLeague } from '@/api/leagues';
import { FounderMultiSelect } from '@/components/@lib/select/FounderMultiSelect';
import ImageSource from '@/components/ImageSource';
import type { UploadedImage } from '@/lib/images';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useLeague } from '../store/useLeague';

type LeagueFormValues = {
  name: string;
  about: string;
  facebook: string;
  twitter: string;
  instagram: string;
  website: string;
  imageSource: string;
  founderIds: string[];
  isComplete: boolean;
};

export function LeagueFormDrawer() {
  const { mutateAsync: saveLeagueAsync, isPending: isSaving } = useSaveLeague();

  const opened = useLeague((e) => e.openDrawer);
  const drawerType = useLeague((e) => e.drawerType);
  const reset = useLeague((e) => e.resetLeagueStore);
  const updateLeagueFormValues = useLeague((e) => e.updateLeagueFormValues);
  const setPage = useLeague((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} League`;
  const isSubmitting = isSaving;

  const values: LeagueFormValues = {
    name: updateLeagueFormValues?.name ?? '',
    about: updateLeagueFormValues?.about ?? '',
    facebook: updateLeagueFormValues?.facebook ?? '',
    twitter: updateLeagueFormValues?.twitter ?? '',
    instagram: updateLeagueFormValues?.instagram ?? '',
    website: updateLeagueFormValues?.website ?? '',
    imageSource: updateLeagueFormValues?.imageSource ?? '',
    founderIds: updateLeagueFormValues?.founderIds ?? [],
    isComplete: updateLeagueFormValues?.isComplete ?? false,
  };

  const createLeague = async ({ imageSource, ...input }: LeagueFormValues) => {
    await saveLeagueAsync(
      { input, image: { imageSource, uploaded: uploadedImage } },
      {
        onSuccess: async () => {
          setPage(1);
          showSuccessToast('League created successfully');
          onDrawerClose();
          await revalidateWebsite(['/', '/leagues']);
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const updateLeague = async (input: LeagueFormValues) => {
    const { imageSource, ...changedFields } = getChangedFields(input, values);

    if (Object.keys(changedFields).length === 0 && imageSource === undefined && !uploadedImage) {
      showInfoToast('No changes detected');
      return;
    }

    const nameHasNotChanged = !('name' in changedFields);
    const revalidatePaths = ['/', '/leagues'];

    if (nameHasNotChanged && values.name) {
      const slug = generateSlug(values.name);
      revalidatePaths.push(`/leagues/${slug}`);
    }

    await saveLeagueAsync(
      {
        id: updateLeagueFormValues.id,
        input: changedFields,
        image: {
          imageSource: input.imageSource,
          previousImageSource: values.imageSource,
          uploaded: uploadedImage,
        },
        currentName: values.name,
        currentImage: updateLeagueFormValues.image,
      },
      {
        onSuccess: async () => {
          setPage(1);
          showSuccessToast('League updated successfully');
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
      const inputWithoutId = values.value;

      if (!inputWithoutId.name) {
        return;
      }

      const input = {
        name: inputWithoutId.name,
        about: inputWithoutId.about ?? '',
        facebook: inputWithoutId.facebook ?? '',
        twitter: inputWithoutId.twitter ?? '',
        instagram: inputWithoutId.instagram ?? '',
        website: inputWithoutId.website ?? '',
        imageSource: inputWithoutId.imageSource ?? '',
        founderIds: inputWithoutId.founderIds ?? [],
        isComplete: inputWithoutId.isComplete ?? false,
      };

      drawerType === 'create' ? createLeague(input) : updateLeague(input);
    },
  });

  const onDrawerClose = () => {
    reset();
    setUploadedImage(null);
    form.reset();
  };

  const validateUrl = (value: string | undefined | null) => {
    return !value ? undefined : isValidHttpUrl(value) ? '' : 'Invalid URL';
  };

  return (
    <Drawer opened={opened} onClose={onDrawerClose} title={drawerTitle} position="right">
      <form
        onSubmit={(e) => {
          e.preventDefault();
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
                disabled={isSubmitting}
                label="Name"
                description=""
                required
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="about"
            children={(field) => (
              <Textarea
                disabled={isSubmitting}
                label="About"
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
                minRows={3}
              />
            )}
          />

          <form.Field
            name="facebook"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Facebook"
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="twitter"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <TextInput
                label="Twitter"
                disabled={isSubmitting}
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="instagram"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <TextInput
                label="Instagram"
                disabled={isSubmitting}
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="website"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <TextInput
                label="Website"
                disabled={isSubmitting}
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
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
                folder="league"
                onUpload={setUploadedImage}
              />
            )}
          />

          <form.Field
            name="founderIds"
            children={(field) => (
              <FounderMultiSelect
                disabled={isSubmitting}
                name={field.name}
                required={false}
                value={field.state.value ?? []}
                onChange={(value) => field.handleChange(value)}
                onBlur={field.handleBlur}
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
                description="Mark this league as complete"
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
