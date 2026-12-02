import { modals } from '@mantine/modals';
import { handleGraphQLError } from './handleGraphqlError';
import { queryClient } from './queryClient';
import { showSuccessToast } from './showSuccessToast';

interface ConfirmDeleteProps {
  name:
  | 'Emcee'
  | 'League'
  | 'Location'
  | 'User'
  | 'Event'
  | 'Battle'
  | 'Verse'
  | 'Technique'
  | 'Reppin'
  | 'Feedback'
  | 'Founder';
  id: string;
  deleteMutation: any; // TODO - Typecheck this one better. The delete mutateAsync function
  // queryKey: (
  //   | string
  //   | Exact<{
  //       filterInput?: InputMaybe<FilterInput>;
  //     }>
  // )[];
  // TODO - Typecheck this one better. The queryKey is a string[]
  queryKey: any;
  successCallback?: () => Promise<void>;
}

export const confirmDelete = ({ name, id, deleteMutation, queryKey, successCallback }: ConfirmDeleteProps) => {
  const modalId = modals.openContextModal({
    modal: 'confirmDeleteModal',
    title: `Delete ${name} Confirmation`,
    closeOnEscape: true,
    closeOnClickOutside: true,
    withCloseButton: false,
    innerProps: {
      loading: false,
      description: `Are you sure you want to delete this ${name}? This action is destructive and irreversible.`,
      onConfirm: async () => {
        modals.updateContextModal({
          modalId,
          closeOnEscape: false,
          closeOnClickOutside: false,
          innerProps: {
            loading: true,
          },
        });

        try {
          const data = await deleteMutation({ id });
          if (data[`delete${name}`]) {
            await queryClient.invalidateQueries({ queryKey });
            showSuccessToast(`${name} deleted successfully`);
            successCallback?.()
          }
        } catch (ex) {
          handleGraphQLError(ex);
        } finally {
          modals.closeAll();
        }
      },
    },
  });
};
