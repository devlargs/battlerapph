import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, Textarea, TextInput } from '@mantine/core';
import { FileWithPath } from '@mantine/dropzone';
import {
  CreateEmceeInput,
  UpdateEmceeInput,
  useCreateEmceeMutation,
  useGetAllEmceesQuery,
  useUpdateEmceeMutation,
} from '@/graphql/generated/types';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useEmcee } from '@/store/useEmcee';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function EmceeFormDrawer() {
  const { mutateAsync: createEmceeAsync, isPending: createEmceeLoading } = useCreateEmceeMutation();
  const { mutateAsync: updateEmceeAsync, isPending: updateEmceeLoading } = useUpdateEmceeMutation();
  const { mutateAsync: uploadFileAsync, isPending: isUploading } = useFileUpload();

  const queryKey = useGetAllEmceesQuery.getKey();
  const opened = useEmcee((e) => e.openDrawer);
  const drawerType = useEmcee((e) => e.drawerType);
  const reset = useEmcee((e) => e.resetEmceeStore);
  const updateEmceeFormValues = useEmcee((e) => e.updateEmceeFormValues);

  const [files, setFiles] = useState<FileWithPath[]>([]);
  const [existingImage, setExistingImage] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (updateEmceeFormValues?.image) {
      setExistingImage(updateEmceeFormValues.image);
    }
  }, [updateEmceeFormValues]);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Emcee`;

  const getInitialValues = () => {
    if (drawerType === 'create') {
      return {
        alias: '',
        first_name: '',
        last_name: '',
        short_description: '',
        long_description: '',
        accolades: [],
        other_aliases: [],
        image_source: '',
      };
    }
    return {
      alias: updateEmceeFormValues?.alias ?? '',
      first_name: updateEmceeFormValues?.first_name ?? '',
      last_name: updateEmceeFormValues?.last_name ?? '',
      short_description: updateEmceeFormValues?.short_description ?? '',
      long_description: updateEmceeFormValues?.long_description ?? '',
      accolades: updateEmceeFormValues?.accolades ?? [],
      other_aliases: updateEmceeFormValues?.other_aliases ?? [],
      image_source: updateEmceeFormValues?.image_source ?? '',
    };
  };

  const createEmcee = async (input: CreateEmceeInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'emcee', filename: input.alias },
        });
        input.image = uploadResult.image;
        input.image_blur_hash = uploadResult.image_blur_hash;
      }

      const data = await createEmceeAsync({ input });

      if (data.createEmcee._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('Emcee created successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const updateEmcee = async (input: UpdateEmceeInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'emcee', filename: input.alias! },
        });
        input.image = uploadResult.image;
        input.image_blur_hash = uploadResult.image_blur_hash;
      } else if (!existingImage) {
        input.image = null;
        input.image_blur_hash = null;
      }

      const data = await updateEmceeAsync({
        input,
        id: updateEmceeFormValues._id,
      });

      if (data.updateEmcee._id === updateEmceeFormValues._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('Emcee updated successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      const {
        alias,
        first_name,
        last_name,
        short_description,
        long_description,
        accolades,
        other_aliases,
        image_source,
      } = values.value;

      if (drawerType === 'create') {
        createEmcee({
          alias,
          first_name,
          last_name,
          short_description,
          long_description,
          accolades,
          other_aliases,
          image_source,
        });
      } else {
        updateEmcee({
          alias,
          first_name,
          last_name,
          short_description,
          long_description,
          accolades,
          other_aliases,
          image_source,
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
    form.reset(getInitialValues());
    setFiles([]);
    setExistingImage(undefined);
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
            name="first_name"
            children={(field) => (
              <TextInput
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
            name="last_name"
            children={(field) => (
              <TextInput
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
            name="short_description"
            children={(field) => (
              <Textarea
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
            name="long_description"
            children={(field) => (
              <Textarea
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
              <TextInput
                label="Accolades"
                id={field.name}
                name={field.name}
                value={field.state.value?.join(', ') ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value.split(',').map((s) => s.trim()))}
              />
            )}
          />

          <form.Field
            name="other_aliases"
            children={(field) => (
              <TextInput
                label="Other Aliases"
                id={field.name}
                name={field.name}
                value={field.state.value?.join(', ') ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value.split(',').map((s) => s.trim()))}
              />
            )}
          />

          <form.Field
            name="image_source"
            children={(field) => (
              <TextInput
                label="Image Source"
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
            data-disabled={createEmceeLoading || updateEmceeLoading || isUploading}
            loading={createEmceeLoading || updateEmceeLoading || isUploading}
            disabled={createEmceeLoading || updateEmceeLoading || isUploading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
