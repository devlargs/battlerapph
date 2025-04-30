import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { isValidHttpUrl } from 'largs-utils';
import { FiX } from 'react-icons/fi';
import {
  ActionIcon,
  Button,
  Drawer,
  Flex,
  Image,
  SimpleGrid,
  Text,
  TextInput,
} from '@mantine/core';
import { Dropzone, FileWithPath, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import {
  CreateLeagueInput,
  UpdateLeagueInput,
  useCreateLeagueMutation,
  useGetAllLeaguesQuery,
  useUpdateLeagueMutation,
} from '@/graphql/generated/types';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useLeague } from '@/store/useLeague';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function LeagueFormDrawer() {
  const { mutateAsync: createLeagueAsync, isPending: createLeagueLoading } =
    useCreateLeagueMutation();
  const { mutateAsync: updateLeagueAsync, isPending: updateLeagueLoading } =
    useUpdateLeagueMutation();
  const { mutateAsync: uploadFileAsync, isPending: isUploading } = useFileUpload();

  const [files, setFiles] = useState<FileWithPath[]>([]);

  const previews = files.map((file, index) => {
    const imageUrl = URL.createObjectURL(file);
    return (
      <div key={index} style={{ position: 'relative' }}>
        <Image src={imageUrl} onLoad={() => URL.revokeObjectURL(imageUrl)} />
        <ActionIcon
          variant="filled"
          color="red"
          size="sm"
          style={{
            position: 'absolute',
            top: 5,
            right: 5,
          }}
          onClick={() => {
            setFiles(files.filter((_, i) => i !== index));
          }}
        >
          <FiX size={14} />
        </ActionIcon>
      </div>
    );
  });

  const queryKey = useGetAllLeaguesQuery.getKey();
  const opened = useLeague((e) => e.openDrawer);
  const drawerType = useLeague((e) => e.drawerType);
  const reset = useLeague((e) => e.resetLeagueStore);
  const updateLeagueFormValues = useLeague((e) => e.updateLeagueFormValues);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} League`;

  const values: CreateLeagueInput | UpdateLeagueInput = updateLeagueFormValues ?? {
    name: '',
    facebook: '',
    twitter: '',
    instagram: '',
    website: '',
  };

  const createLeague = async (input: CreateLeagueInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'test' },
        });
        input.image = uploadResult.image;
        input.image_blur_hash = uploadResult.image_blur_hash;
      }

      const data = await createLeagueAsync({ input });

      if (data.createLeague._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('League created successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const updateLeague = async (input: UpdateLeagueInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'league' },
        });
        input.image = uploadResult.image;
        input.image_blur_hash = uploadResult.image_blur_hash;
      }

      const data = await updateLeagueAsync({
        input,
        id: updateLeagueFormValues._id,
      });

      if (data.updateLeague._id === updateLeagueFormValues._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('League updated successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const form = useForm({
    defaultValues: values,
    onSubmit: (values) => {
      const value = { ...values.value };
      delete (value as any)._id;
      drawerType === 'create' ? createLeague(value) : updateLeague(value);
    },
  });

  const onDrawerClose = () => {
    reset();
    form.reset();
    setFiles([]);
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
            name="facebook"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <TextInput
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
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <Dropzone accept={IMAGE_MIME_TYPE} onDrop={setFiles} mt="md">
            <Text ta="center">Drop League Image Here</Text>
          </Dropzone>

          <SimpleGrid cols={{ base: 1, sm: 4 }}>{previews}</SimpleGrid>

          <Button
            type="submit"
            data-disabled={createLeagueLoading || updateLeagueLoading || isUploading}
            loading={createLeagueLoading || updateLeagueLoading || isUploading}
            disabled={createLeagueLoading || updateLeagueLoading || isUploading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
