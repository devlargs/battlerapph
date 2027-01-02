import type { QueryKey } from '@tanstack/react-query';
import { modals } from '@mantine/modals';
import { handleApiError } from './handleApiError';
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
    | 'Multi Sound'
    | 'Reppin'
    | 'Feedback'
    | 'Founder'
    | 'Contact'
    | 'Tournament';
  id: string;
  /** Deletes the row; throws when nothing was deleted (no permission or already gone). */
  deleteMutation: (id: string) => Promise<unknown>;
  /** Queries to refresh afterwards (the delete hooks already refresh their own entity). */
  queryKey?: QueryKey;
  successCallback?: () => Promise<void> | void;
}

export const confirmDelete = ({
  name,
  id,
  deleteMutation,
  queryKey,
  successCallback,
}: ConfirmDeleteProps) => {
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
          await deleteMutation(id);
          if (queryKey) {
            await queryClient.invalidateQueries({ queryKey });
          }
          showSuccessToast(`${name} deleted successfully`);
          await successCallback?.();
        } catch (error) {
          handleApiError(error);
        } finally {
          modals.closeAll();
        }
      },
    },
  });
};
