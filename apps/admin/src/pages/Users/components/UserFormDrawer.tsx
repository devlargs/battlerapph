import { useEffect } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, PasswordInput, Select, TextInput } from '@mantine/core';
import { useCreateUser, useUpdateUser } from '@/api/users';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { useUser } from '@/pages/Users/store/useUser';
import type { UserRole } from '@/types/database';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { showErrorToast } from '@/utils/showErrorToast';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function UserFormDrawer() {
  const { mutateAsync: createUserAsync, isPending: createUserLoading } = useCreateUser();
  const { mutateAsync: updateUserAsync, isPending: updateUserLoading } = useUpdateUser();

  const opened = useUser((e) => e.openDrawer);
  const drawerType = useUser((e) => e.drawerType);
  const reset = useUser((e) => e.resetUserStore);
  const updateUserFormValues = useUser((e) => e.updateUserFormValues);
  const currentUserId = useLoginStore((e) => e.currentUser?.id);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} User`;
  const isSubmitting = createUserLoading || updateUserLoading;
  // RLS forbids changing your own role.
  const isSelf = drawerType === 'update' && updateUserFormValues.id === currentUserId;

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

  type FormValues = ReturnType<typeof getInitialValues>;

  const createUser = async (input: FormValues) => {
    if (input.password !== input.confirmPassword) {
      showErrorToast('Passwords do not match');
      return;
    }

    try {
      await createUserAsync({
        email: input.emailAddress,
        password: input.password,
        firstName: input.firstName,
        lastName: input.lastName,
        role: (input.role || 'user') as UserRole,
        username: input.username,
      });
      showSuccessToast('User created successfully');
      onDrawerClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  const updateUser = async (input: FormValues) => {
    const initialValues = getInitialValues();
    const pick = (values: FormValues) => ({
      username: values.username,
      firstName: values.firstName,
      lastName: values.lastName,
      role: values.role,
    });
    const changedFields = getChangedFields(pick(input), pick(initialValues));
    if (isSelf) {
      delete changedFields.role;
    }

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    try {
      await updateUserAsync({
        id: updateUserFormValues.id,
        input: {
          username: changedFields.username,
          firstName: changedFields.firstName,
          lastName: changedFields.lastName,
          role: changedFields.role ? (changedFields.role as UserRole) : undefined,
        },
      });
      showSuccessToast('User updated successfully');
      onDrawerClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      if (drawerType === 'create') {
        createUser(values.value);
      } else {
        updateUser(values.value);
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
                disabled={isSubmitting || drawerType === 'update'}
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
                disabled={isSubmitting || isSelf}
                required
                label="Role"
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value ?? '')}
                data={[
                  { value: 'superadmin', label: 'Superadmin' },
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
