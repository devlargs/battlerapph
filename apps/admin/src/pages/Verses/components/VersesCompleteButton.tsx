import { Button } from '@mantine/core';
import { useConfirmBattleFlags } from '../hooks/useConfirmBattleFlags';

/** Marks the battle's verses complete or incomplete; leaves the editor's edits alone. */
export function VersesCompleteButton({
  battle,
}: {
  battle: { id: string; verseIsComplete: boolean };
}) {
  const confirmFlags = useConfirmBattleFlags(battle.id);

  return battle.verseIsComplete ? (
    <Button
      variant="default"
      onClick={() =>
        confirmFlags({
          question: 'Are you sure you want to mark these verses as incomplete?',
          confirm: 'Mark incomplete',
          color: 'gray',
          input: { verseIsComplete: false },
        })
      }
    >
      Mark verses incomplete
    </Button>
  ) : (
    <Button
      variant="light"
      color="green"
      onClick={() =>
        confirmFlags({
          question: 'Are you sure you want to mark these verses as complete?',
          confirm: 'Mark complete',
          color: 'green',
          input: { verseIsComplete: true },
        })
      }
    >
      Mark verses complete
    </Button>
  );
}
