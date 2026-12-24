import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import { useSaveReppin } from '@/api/reppins';
import ImageSource from '@/components/ImageSource';
import type { UploadedImage } from '@/lib/images';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useReppin } from '../store/useReppin';

export function ReppinFormDrawer() {
  const { mutateAsync: saveReppinAsync, isPending: isSaving } = useSaveReppin();

  const opened = useReppin((e) => e.openDrawer);
  const drawerType = useReppin((e) => e.drawerType);
  const reset = useReppin((e) => e.resetReppinStore);
  const updateReppinFormValues = useReppin((e) => e.updateReppinFormValues);
  const setPage = useReppin((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Reppin`;
  const isSubmitting = isSaving;

  type ReppinFormValues = { name: string; imageSource: string };

  const values: ReppinFormValues = {
    name: updateReppinFormValues?.name ?? '',
    imageSource: updateReppinFormValues?.imageSource ?? '',
  };

  const createReppin = async (input: ReppinFormValues) => {
    await saveReppinAsync(
      {
        input: { name: input.name },
        image: { imageSource: input.imageSource, uploaded: uploadedImage },
      },
      {
        onSuccess: () => {
          setPage(1);
          showSuccessToast('Reppin created successfully');
          onDrawerClose();
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const updateReppin = async (input: ReppinFormValues) => {
    const changedFields = getChangedFields(input, values);

    if (Object.keys(changedFields).length === 0 && !uploadedImage) {
      showInfoToast('No changes detected');
      return;
    }

    await saveReppinAsync(
      {
        id: updateReppinFormValues.id,
        input: { name: changedFields.name },
        image: {
          imageSource: input.imageSource,
          previousImageSource: values.imageSource,
          uploaded: uploadedImage,
        },
        currentName: values.name,
        currentImage: updateReppinFormValues.image,
      },
      {
        onSuccess: async () => {
          showSuccessToast('Reppin updated successfully');
          onDrawerClose();
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const form = useForm({
    defaultValues: values,
    onSubmit: (values) => {
      if (!values.value.name) {
        return;
      }

      const input = {
        name: values.value.name,
        imageSource: values.value.imageSource ?? '',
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
                getName={() => form.getFieldValue('name')}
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
