import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import {
  CreateTechniqueInput,
  UpdateTechniqueInput,
  useCreateTechniqueMutation,
  useGetTechniquesQuery,
  useUpdateTechniqueMutation,
} from '@/graphql/generated/types';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useTechnique } from '../store/useTechnique';

export function TechniqueFormDrawer() {
  const { mutateAsync: createTechniqueAsync, isPending: createTechniqueLoading } =
    useCreateTechniqueMutation();
  const { mutateAsync: updateTechniqueAsync, isPending: updateTechniqueLoading } =
    useUpdateTechniqueMutation();

  const opened = useTechnique((e) => e.openDrawer);
  const drawerType = useTechnique((e) => e.drawerType);
  const reset = useTechnique((e) => e.resetTechniqueStore);
  const updateTechniqueFormValues = useTechnique((e) => e.updateTechniqueFormValues);
  const setPage = useTechnique((e) => e.setPage);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Technique`;
  const isSubmitting = createTechniqueLoading || updateTechniqueLoading;

  const values: CreateTechniqueInput | UpdateTechniqueInput = updateTechniqueFormValues ?? {
    name: '',
  };

  const invalidateTechniqueQuery = async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const baseKey = useGetTechniquesQuery.getKey();
        return query.queryKey[0] === baseKey[0];
      },
      type: 'all',
    });
    setPage(1);
  };

  const createTechnique = async (input: CreateTechniqueInput) => {
    await createTechniqueAsync(
      { input },
      {
        onSuccess: () => {
          invalidateTechniqueQuery();
          showSuccessToast('Technique created successfully');
          onDrawerClose();
        },
        onError: (error) => handleGraphQLError(error),
      }
    );
  };

  const updateTechnique = async (input: UpdateTechniqueInput) => {
    const changedFields = getChangedFields(input, values);

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    await updateTechniqueAsync(
      {
        input: changedFields,
        id: updateTechniqueFormValues._id,
      },
      {
        onSuccess: async () => {
          invalidateTechniqueQuery();
          showSuccessToast('Technique updated successfully');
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
      };

      drawerType === 'create' ? createTechnique(input) : updateTechnique(input);
    },
  });

  const onDrawerClose = () => {
    reset();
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
                description="The name of the technique"
                required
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
