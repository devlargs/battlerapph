import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import ImageSource from '@/components/ImageSource';
import {
  CreateFounderInput,
  UpdateFounderInput,
  useCreateFounderMutation,
  useGetFoundersQuery,
  useUpdateFounderMutation,
} from '@/graphql/generated/types';
import { UploadResponse } from '@/hooks/useFileUpload';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { withUploadedImage } from '@/utils/withUploadedImage';
import { useFounder } from '../store/useFounder';

export function FounderFormDrawer() {
  const { mutateAsync: createFounderAsync, isPending: createFounderLoading } =
    useCreateFounderMutation();
  const { mutateAsync: updateFounderAsync, isPending: updateFounderLoading } =
    useUpdateFounderMutation();

  const opened = useFounder((e) => e.openDrawer);
  const drawerType = useFounder((e) => e.drawerType);
  const reset = useFounder((e) => e.resetFounderStore);
  const updateFounderFormValues = useFounder((e) => e.updateFounderFormValues);
  const setPage = useFounder((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadResponse | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Founder`;
  const isSubmitting = createFounderLoading || updateFounderLoading;

  const invalidateFounderQuery = async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const baseKey = useGetFoundersQuery.getKey();
        return query.queryKey[0] === baseKey[0];
      },
      type: 'all',
    });
    setPage(1);
  };

  const getInitialValues = () => {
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

  const createFounder = async (input: CreateFounderInput) => {
    await createFounderAsync(
      { input: withUploadedImage(input, uploadedImage) },
      {
        onSuccess: () => {
          invalidateFounderQuery();
          showSuccessToast('Founder created successfully');
          onDrawerClose();
        },
        onError: (error) => handleGraphQLError(error),
      }
    );
  };

  const updateFounder = async (input: UpdateFounderInput) => {
    const initialValues = getInitialValues();
    const changedFields = getChangedFields(input, initialValues);

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    await updateFounderAsync(
      {
        input: withUploadedImage(changedFields, uploadedImage),
        id: updateFounderFormValues._id,
      },
      {
        onSuccess: () => {
          invalidateFounderQuery();
          showSuccessToast('Founder updated successfully');
          onDrawerClose();
        },
        onError: (error) => handleGraphQLError(error),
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
