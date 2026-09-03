import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import ImageSource from '@/components/ImageSource';
import {
  CreateReppinInput,
  UpdateReppinInput,
  useCreateReppinMutation,
  useGetReppinsQuery,
  useUpdateReppinMutation,
} from '@/graphql/generated/types';
import { UploadResponse } from '@/hooks/useFileUpload';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { withUploadedImage } from '@/utils/withUploadedImage';
import { useReppin } from '../store/useReppin';

export function ReppinFormDrawer() {
  const { mutateAsync: createReppinAsync, isPending: createReppinLoading } =
    useCreateReppinMutation();
  const { mutateAsync: updateReppinAsync, isPending: updateReppinLoading } =
    useUpdateReppinMutation();

  const opened = useReppin((e) => e.openDrawer);
  const drawerType = useReppin((e) => e.drawerType);
  const reset = useReppin((e) => e.resetReppinStore);
  const updateReppinFormValues = useReppin((e) => e.updateReppinFormValues);
  const setPage = useReppin((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadResponse | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Reppin`;
  const isSubmitting = createReppinLoading || updateReppinLoading;

  const values: CreateReppinInput | UpdateReppinInput = updateReppinFormValues ?? {
    name: '',
    imageSource: '',
  };

  const invalidateReppinQuery = async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const baseKey = useGetReppinsQuery.getKey();
        return query.queryKey[0] === baseKey[0];
      },
      type: 'all',
    });
    setPage(1);
  };

  const createReppin = async (input: CreateReppinInput) => {
    await createReppinAsync(
      { input: withUploadedImage(input, uploadedImage) },
      {
        onSuccess: () => {
          invalidateReppinQuery();
          showSuccessToast('Reppin created successfully');
          onDrawerClose();
        },
        onError: (error) => handleGraphQLError(error),
      }
    );
  };

  const updateReppin = async (input: UpdateReppinInput) => {
    const changedFields = getChangedFields(input, values);

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    await updateReppinAsync(
      {
        input: withUploadedImage(changedFields, uploadedImage),
        id: updateReppinFormValues._id,
      },
      {
        onSuccess: async () => {
          invalidateReppinQuery();
          showSuccessToast('Reppin updated successfully');
          onDrawerClose();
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
        imageSource: inputWithoutId.imageSource,
      };

      drawerType === 'create' ? createReppin(input) : updateReppin(input);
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
                description="The name of the reppin"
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
            name="imageSource"
            children={(field) => (
              <ImageSource
                isSubmitting={isSubmitting}
                field={field}
                folder="reppin"
                onUpload={setUploadedImage}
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
