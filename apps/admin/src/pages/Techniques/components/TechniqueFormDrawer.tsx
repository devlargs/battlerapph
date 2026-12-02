import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import { useSaveTechnique, type TechniqueInput } from '@/api/techniques';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useTechnique } from '../store/useTechnique';

export function TechniqueFormDrawer() {
  const { mutateAsync: saveTechniqueAsync, isPending: isSaving } = useSaveTechnique();

  const opened = useTechnique((e) => e.openDrawer);
  const drawerType = useTechnique((e) => e.drawerType);
  const reset = useTechnique((e) => e.resetTechniqueStore);
  const updateTechniqueFormValues = useTechnique((e) => e.updateTechniqueFormValues);
  const setPage = useTechnique((e) => e.setPage);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Technique`;
  const isSubmitting = isSaving;

  const values: TechniqueInput = { name: updateTechniqueFormValues?.name ?? '' };

  const createTechnique = async (input: TechniqueInput) => {
    await saveTechniqueAsync(
      { input },
      {
        onSuccess: () => {
          setPage(1);
          showSuccessToast('Technique created successfully');
          onDrawerClose();
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const updateTechnique = async (input: TechniqueInput) => {
    const changedFields = getChangedFields(input, values);

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    await saveTechniqueAsync(
      {
        input: changedFields,
        id: updateTechniqueFormValues.id,
      },
      {
        onSuccess: async () => {
          setPage(1);
          showSuccessToast('Technique updated successfully');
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

      const input = { name: values.value.name };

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
