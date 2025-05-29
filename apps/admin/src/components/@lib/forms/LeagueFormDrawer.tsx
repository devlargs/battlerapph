import { useForm } from '@tanstack/react-form';
import { isValidHttpUrl } from 'largs-utils';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import {
  CreateLeagueInput,
  UpdateLeagueInput,
  useCreateLeagueMutation,
  useGetAllLeaguesQuery,
  useUpdateLeagueMutation,
} from '@/graphql/generated/types';
import { useLeague } from '@/store/useLeague';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function LeagueFormDrawer() {
  const { mutateAsync: createLeagueAsync, isPending: createLeagueLoading } =
    useCreateLeagueMutation();
  const { mutateAsync: updateLeagueAsync, isPending: updateLeagueLoading } =
    useUpdateLeagueMutation();

  const queryKey = useGetAllLeaguesQuery.getKey();
  const opened = useLeague((e) => e.openDrawer);
  const drawerType = useLeague((e) => e.drawerType);
  const reset = useLeague((e) => e.resetLeagueStore);
  const updateLeagueFormValues = useLeague((e) => e.updateLeagueFormValues);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} League`;
  const isSubmitting = createLeagueLoading || updateLeagueLoading;

  const values: CreateLeagueInput | UpdateLeagueInput = updateLeagueFormValues ?? {
    name: '',
    facebook: '',
    twitter: '',
    instagram: '',
    website: '',
  };

  const createLeague = async (input: CreateLeagueInput) => {
    try {
      const data = await createLeagueAsync({ input });

      if (data.createLeague._id) {
        await queryClient.invalidateQueries({ queryKey });
        showSuccessToast('League created successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const updateLeague = async (input: UpdateLeagueInput) => {
    try {
      const changedFields = getChangedFields(input, values);

      if (Object.keys(changedFields).length === 0) {
        showInfoToast('No changes detected');
        return;
      }

      const data = await updateLeagueAsync({
        input: changedFields,
        id: updateLeagueFormValues._id,
      });

      if (data.updateLeague._id === updateLeagueFormValues._id) {
        await queryClient.invalidateQueries({ queryKey });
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
        facebook: inputWithoutId.facebook ?? '',
        twitter: inputWithoutId.twitter ?? '',
        instagram: inputWithoutId.instagram ?? '',
        website: inputWithoutId.website ?? '',
        imageSource: inputWithoutId.imageSource ?? '',
      };

      drawerType === 'create' ? createLeague(input) : updateLeague(input);
    },
  });

  const onDrawerClose = () => {
    reset();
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
              <TextInput
                label="Image Source"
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
