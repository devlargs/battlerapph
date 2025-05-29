import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, PasswordInput, Select, TextInput } from '@mantine/core';
import { FileWithPath } from '@mantine/dropzone';
import { ImageUpload } from '@/components/ImageUpload/ImageUpload';
import {
  CreateUserInput,
  UpdateUserInput,
  useCreateUserMutation,
  useGetAllUsersQuery,
  useUpdateUserMutation,
} from '@/graphql/generated/types';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useUser } from '@/store/useUser';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function UserFormDrawer() {
  const { mutateAsync: createUserAsync, isPending: createUserLoading } = useCreateUserMutation();
  const { mutateAsync: updateUserAsync, isPending: updateUserLoading } = useUpdateUserMutation();
  const { mutateAsync: uploadFileAsync, isPending: isUploading } = useFileUpload();

  const queryKey = useGetAllUsersQuery.getKey();
  const opened = useUser((e) => e.openDrawer);
  const drawerType = useUser((e) => e.drawerType);
  const reset = useUser((e) => e.resetUserStore);
  const updateUserFormValues = useUser((e) => e.updateUserFormValues);

  const [files, setFiles] = useState<FileWithPath[]>([]);
  const [existingImage, setExistingImage] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (updateUserFormValues?.image) {
      setExistingImage(updateUserFormValues.image);
    }
  }, [updateUserFormValues]);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} User`;
  const isSubmitting = createUserLoading || updateUserLoading || isUploading;

  const getInitialValues = () => {
    if (drawerType === 'create') {
      return {
        username: '',
        firstName: '',
        lastName: '',
        role: '',
        emailAddress: '',
        password: '',
        confirmPassword: '',
      };
    }
    return {
      username: updateUserFormValues?.username ?? '',
      firstName: updateUserFormValues?.firstName ?? '',
      lastName: updateUserFormValues?.lastName ?? '',
      role: updateUserFormValues?.role ?? '',
      emailAddress: updateUserFormValues?.emailAddress ?? '',
      password: '',
      confirmPassword: '',
    };
  };

  const createUser = async (input: CreateUserInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'user', filename: input.emailAddress },
        });
        input.image = uploadResult.image;
        input.imageBlurHash = uploadResult.imageBlurHash;
      }

      const data = await createUserAsync({ input });

      if (data.createUser._id) {
        await queryClient.invalidateQueries({ queryKey });
        showSuccessToast('User created successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const updateUser = async (input: UpdateUserInput) => {
    try {
      const initialValues = getInitialValues();
      const changedFields = getChangedFields(input, initialValues);

      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'user', filename: input.emailAddress! },
        });
        changedFields.image = uploadResult.image;
        changedFields.imageBlurHash = uploadResult.imageBlurHash;
      } else if (!existingImage) {
        changedFields.image = null;
        changedFields.imageBlurHash = null;
      }

      if (Object.keys(changedFields).length === 0) {
        showInfoToast('No changes detected');
        return;
      }

      const data = await updateUserAsync({
        input: changedFields,
        id: updateUserFormValues._id,
      });

      if (data.updateUser._id === updateUserFormValues._id) {
        await queryClient.invalidateQueries({ queryKey });
        showSuccessToast('User updated successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      const { username, firstName, lastName, role, emailAddress, password, confirmPassword } =
        values.value;

      if (drawerType === 'create') {
        createUser({
          username,
          firstName,
          lastName,
          role,
          emailAddress,
          password,
          confirmPassword,
        });
      } else {
        updateUser({
          username,
          firstName,
          lastName,
          role,
          emailAddress,
        });
      }
    },
  });

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, updateUserFormValues]);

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
            name="emailAddress"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Email Address"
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
            name="username"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Username"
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
            name="firstName"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                required
                label="First Name"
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
            name="lastName"
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                required
                label="Last Name"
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
            name="role"
            children={(field) => (
              <Select
                disabled={isSubmitting}
                required
                label="Role"
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value ?? '')}
                data={[
                  { value: 'admin', label: 'Admin' },
                  { value: 'user', label: 'User' },
                ]}
              />
            )}
          />

          {drawerType === 'create' && (
            <>
              <form.Field
                name="password"
                children={(field) => (
                  <PasswordInput
                    disabled={isSubmitting}
                    label="Password"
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
                name="confirmPassword"
                children={(field) => (
                  <PasswordInput
                    disabled={isSubmitting}
                    label="Confirm Password"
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
            </>
          )}

          <ImageUpload
            onFilesChange={setFiles}
            onExistingImageChange={setExistingImage}
            existingImage={existingImage}
            label="Drop User Image Here"
            disabled={isSubmitting}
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
