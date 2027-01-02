import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useUpdateBattleFlags, type BattleFlagsInput } from '@/api/battles';
import { handleApiError } from '@/utils/handleApiError';

interface FlagsConfirmation {
  question: string;
  confirm: string;
  color: string;
  input: BattleFlagsInput;
}

/** Changes a battle's publish state or completeness once the admin confirms. */
export function useConfirmBattleFlags(battleId: string) {
  const { mutateAsync: updateBattleFlags } = useUpdateBattleFlags();

  return ({ question, confirm, color, input }: FlagsConfirmation) =>
    modals.openConfirmModal({
      title: 'Confirm',
      children: <Text>{question}</Text>,
      labels: { confirm, cancel: 'Cancel' },
      confirmProps: { color },
      onConfirm: async () => {
        try {
          await updateBattleFlags({ id: battleId, input });
        } catch (error) {
          handleApiError(error);
        }
      },
    });
}
