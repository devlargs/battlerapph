import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { generateSlug, isValidHttpUrl } from 'largs-utils';
import { Button, Drawer, Flex, Switch, Textarea, TextInput } from '@mantine/core';
import { FounderMultiSelect } from '@/components/@lib/select/FounderMultiSelect';
import ImageSource from '@/components/ImageSource';
import {
  CreateLeagueInput,
  UpdateLeagueInput,
  useCreateLeagueMutation,
  useGetLeaguesQuery,
  useUpdateLeagueMutation,
} from '@/graphql/generated/types';
import { UploadResponse } from '@/hooks/useFileUpload';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { withUploadedImage } from '@/utils/withUploadedImage';
import { useLeague } from '../store/useLeague';

export function LeagueFormDrawer() {
  const { mutateAsync: createLeagueAsync, isPending: createLeagueLoading } =
    useCreateLeagueMutation();
  const { mutateAsync: updateLeagueAsync, isPending: updateLeagueLoading } =
    useUpdateLeagueMutation();

  const opened = useLeague((e) => e.openDrawer);
  const drawerType = useLeague((e) => e.drawerType);
  const reset = useLeague((e) => e.resetLeagueStore);
  const updateLeagueFormValues = useLeague((e) => e.updateLeagueFormValues);
  const setPage = useLeague((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadResponse | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} League`;
  const isSubmitting = createLeagueLoading || updateLeagueLoading;

  const values: CreateLeagueInput | UpdateLeagueInput = updateLeagueFormValues ?? {
    name: '',
    about: '',
    facebook: '',
    twitter: '',
    instagram: '',
    website: '',
    founder: [],
    isComplete: false,
  };

  const invalidateEmceeQuery = async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const baseKey = useGetLeaguesQuery.getKey();
        return query.queryKey[0] === baseKey[0];
      },
      type: 'all',
    });
    setPage(1);
  };

  const createLeague = async (input: CreateLeagueInput) => {
    await createLeagueAsync(
      { input: withUploadedImage(input, uploadedImage) },
      {
        onSuccess: async () => {
          invalidateEmceeQuery();
          showSuccessToast('League created successfully');
          onDrawerClose();
          await revalidateWebsite(['/', '/leagues']);
        },
        onError: (error) => handleGraphQLError(error),
      }
    );
  };

  const updateLeague = async (input: UpdateLeagueInput) => {
    const changedFields = getChangedFields(input, values);

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    const nameHasNotChanged = !('name' in changedFields);
    const revalidatePaths = ['/', '/leagues'];

    if (nameHasNotChanged && values.name) {
      const slug = generateSlug(values.name);
      revalidatePaths.push(`/leagues/${slug}`);
    }

    await updateLeagueAsync(
      {
        input: withUploadedImage(changedFields, uploadedImage),
        id: updateLeagueFormValues._id,
      },
      {
        onSuccess: async () => {
          invalidateEmceeQuery();
          showSuccessToast('League updated successfully');
          onDrawerClose();
          await revalidateWebsite(revalidatePaths);
        },
        onError: (error) => handleGraphQLError(error),
      }
    );
  };

  const form = useForm({
    defaultValues: values,
    onSubmit: (values) => {
      const formValue = { ...values.value };

      const inputWithoutId =
        '_id' in formValue
          ? (() => {
              const { _id, ...rest } = formValue;
              return rest;
            })()
          : formValue;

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
        founder: inputWithoutId.founder ?? [],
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
            name="founder"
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
