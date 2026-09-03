import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { generateSlug } from 'largs-utils';
import { Button, Drawer, Flex, Switch, Textarea, TextInput } from '@mantine/core';
import { CreatableMultiSelect } from '@/components/@lib/select/CreatableMultiSelect/CreatableMultiSelect';
import ImageSource from '@/components/ImageSource';
import {
  CreateEmceeInput,
  UpdateEmceeInput,
  useCreateEmceeMutation,
  useGetEmceesQuery,
  useUpdateEmceeMutation,
} from '@/graphql/generated/types';
import { UploadResponse } from '@/hooks/useFileUpload';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { withUploadedImage } from '@/utils/withUploadedImage';
import { useEmcee } from '../store/useEmcee';

export function EmceeFormDrawer() {
  const { mutateAsync: createEmceeAsync, isPending: createEmceeLoading } = useCreateEmceeMutation();
  const { mutateAsync: updateEmceeAsync, isPending: updateEmceeLoading } = useUpdateEmceeMutation();

  const opened = useEmcee((e) => e.openDrawer);
  const drawerType = useEmcee((e) => e.drawerType);
  const reset = useEmcee((e) => e.resetEmceeStore);
  const updateEmceeFormValues = useEmcee((e) => e.updateEmceeFormValues);
  const setPage = useEmcee((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadResponse | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Emcee`;
  const isSubmitting = createEmceeLoading || updateEmceeLoading;

  const invalidateEmceeQuery = async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const baseKey = useGetEmceesQuery.getKey();
        return query.queryKey[0] === baseKey[0];
      },
      refetchType: 'active',
    });
    setPage(1);
  };

  const getInitialValues = () => {
    if (drawerType === 'create') {
      return {
        alias: '',
        firstName: '',
        lastName: '',
        shortDescription: '',
        longDescription: '',
        accolades: [],
        otherAliases: [],
        imageSource: '',
        facebook: '',
        instagram: '',
        spotify: '',
        twitter: '',
        youtube: '',
        isComplete: false,
      };
    }
    return {
      alias: updateEmceeFormValues?.alias ?? '',
      firstName: updateEmceeFormValues?.firstName ?? '',
      lastName: updateEmceeFormValues?.lastName ?? '',
      shortDescription: updateEmceeFormValues?.shortDescription ?? '',
      longDescription: updateEmceeFormValues?.longDescription ?? '',
      accolades: updateEmceeFormValues?.accolades ?? [],
      otherAliases: updateEmceeFormValues?.otherAliases ?? [],
      imageSource: updateEmceeFormValues?.imageSource ?? '',
      facebook: updateEmceeFormValues?.facebook ?? '',
      instagram: updateEmceeFormValues?.instagram ?? '',
      spotify: updateEmceeFormValues?.spotify ?? '',
      twitter: updateEmceeFormValues?.twitter ?? '',
      youtube: updateEmceeFormValues?.youtube ?? '',
      isComplete: updateEmceeFormValues?.isComplete ?? false,
    };
  };

  const createEmcee = async (input: CreateEmceeInput) => {
    await createEmceeAsync(
      { input: withUploadedImage(input, uploadedImage) },
      {
        onSuccess: async () => {
          await invalidateEmceeQuery();
          showSuccessToast('Emcee created successfully');
          onDrawerClose();
          void revalidateWebsite(['/', '/emcees']);
        },
        onError: (error) => handleGraphQLError(error),
      }
    );
  };

  const updateEmcee = async (input: UpdateEmceeInput) => {
    const initialValues = getInitialValues();
    const changedFields = getChangedFields(input, initialValues);

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    const aliasHasNotChanged = !('alias' in changedFields);
    const revalidatePaths = ['/', '/emcees'];

    if (aliasHasNotChanged && initialValues.alias) {
      const slug = generateSlug(initialValues.alias);
      revalidatePaths.push(`/emcees/${slug}`);
    }

    await updateEmceeAsync(
      {
        input: withUploadedImage(changedFields, uploadedImage),
        id: updateEmceeFormValues._id,
      },
      {
        onSuccess: async () => {
          await invalidateEmceeQuery();
          showSuccessToast('Emcee updated successfully');
          onDrawerClose();
          void revalidateWebsite(revalidatePaths);
        },
        onError: (error) => handleGraphQLError(error),
      }
    );
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      const {
        alias,
        firstName,
        lastName,
        shortDescription,
        longDescription,
        accolades,
        otherAliases,
        imageSource,
        facebook,
        instagram,
        spotify,
        twitter,
        youtube,
        isComplete,
      } = values.value;

      if (drawerType === 'create') {
        createEmcee({
          alias,
          firstName,
          lastName,
          shortDescription,
          longDescription,
          accolades,
          otherAliases,
          imageSource,
          facebook,
          instagram,
          spotify,
          twitter,
          youtube,
          isComplete,
        });
      } else {
        updateEmcee({
          alias,
          firstName,
          lastName,
          shortDescription,
          longDescription,
          accolades,
          otherAliases,
          imageSource,
          facebook,
          instagram,
          spotify,
          twitter,
          youtube,
          isComplete,
        });
      }
    },
  });

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, updateEmceeFormValues]);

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
                description="The emcee's stage name"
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
            name="shortDescription"
            children={(field) => (
              <Textarea
                autosize
                disabled={isSubmitting}
                label="Short Description"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="longDescription"
            children={(field) => (
              <Textarea
                autosize
                minRows={10}
                maxRows={10}
                disabled={isSubmitting}
                label="Long Description"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="accolades"
            children={(field) => (
              <CreatableMultiSelect
                disabled={isSubmitting}
                label="Accolades"
                name={field.name}
                value={field.state.value ?? []}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value)}
                required={false}
                error={field.state.meta.errors?.[0]}
                disableDropdown
              />
            )}
          />

          <form.Field
            name="otherAliases"
            children={(field) => (
              <CreatableMultiSelect
                disabled={isSubmitting}
                label="Other Aliases"
                name={field.name}
                value={field.state.value ?? []}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value)}
                required={false}
                error={field.state.meta.errors?.[0]}
                disableDropdown
              />
            )}
          />

          <form.Field
            name="imageSource"
            children={(field) => (
              <ImageSource
                isSubmitting={isSubmitting}
                field={field}
                folder="emcee"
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
            name="spotify"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Spotify Profile URL"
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
            name="youtube"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="YouTube Channel URL"
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="isComplete"
            children={(field) => (
              <Switch
                disabled={isSubmitting}
                label="Complete"
                description="Mark this emcee profile as complete"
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
