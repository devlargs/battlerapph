import { useNavigate } from 'react-router-dom';
import { Button, Group, Menu, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  useDeleteBattle,
  useUpdateBattleFlags,
  type Battle,
  type BattleFlagsInput,
} from '@/api/battles';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { GenerateVerseButton } from '@/pages/Verses/components/GenerateVerseButton';
import { useJudging } from '@/pages/Verses/store/useJudging';
import { confirmDelete } from '@/utils/confirmDelete';
import { handleApiError } from '@/utils/handleApiError';

interface BattleRowActionsProps {
  battle: Battle;
  onUpdate: () => void;
  onFeature: () => void;
}

/** A battle's actions: the daily ones as buttons, the rest in the More menu. */
export function BattleRowActions({ battle, onUpdate, onFeature }: BattleRowActionsProps) {
  const navigate = useNavigate();
  const openJudging = useJudging((e) => e.open);
  const { mutateAsync: updateBattleFlags } = useUpdateBattleFlags();
  const { mutateAsync: deleteMutation } = useDeleteBattle();
  // Transcription runs on the machine serving the console, so only the local
  // dev console offers it. `import.meta.env.DEV` is false in a build, which
  // drops the button and its code.
  const role = useCurrentUserRole();
  const canGenerateVerse = import.meta.env.DEV && role === 'superadmin';

  const isPublished = battle.status === 'PUBLISHED';

  const confirmFlags = (
    question: string,
    confirm: string,
    color: string,
    input: BattleFlagsInput
  ) =>
    modals.openConfirmModal({
      title: 'Confirm',
      children: <Text>{question}</Text>,
      labels: { confirm, cancel: 'Cancel' },
      confirmProps: { color },
      onConfirm: async () => {
        try {
          await updateBattleFlags({ id: battle.id, input });
        } catch (error) {
          handleApiError(error);
        }
      },
    });

  const togglePublished = () =>
    isPublished
      ? confirmFlags('Are you sure you want to unpublish this verse?', 'Unpublish', 'blue', {
          status: 'IN_PROGRESS',
        })
      : confirmFlags('Are you sure you want to publish this verse?', 'Publish', 'green', {
          status: 'PUBLISHED',
        });

  const toggleVersesComplete = () =>
    battle.verseIsComplete
      ? confirmFlags(
          'Are you sure you want to mark this verse as incomplete?',
          'Mark Incomplete',
          'gray',
          { verseIsComplete: false }
        )
      : confirmFlags(
          'Are you sure you want to mark this verse as complete?',
          'Mark Complete',
          'green',
          { verseIsComplete: true }
        );

  return (
    <Group gap="xs" wrap="nowrap">
      <Button size="compact-xs" onClick={() => navigate(`/admin/battles/${battle.id}/verses`)}>
        Edit verses
      </Button>
      {canGenerateVerse && battle.status === 'EMPTY' && <GenerateVerseButton battle={battle} />}
      <Button size="compact-xs" variant="default" onClick={onUpdate}>
        Update
      </Button>
      <Menu position="bottom-end" shadow="md">
        <Menu.Target>
          <Button
            size="compact-xs"
            variant="default"
            aria-label={`More actions for ${battle.name}`}
          >
            More
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          {!battle.promo && <Menu.Item onClick={() => openJudging(battle)}>Judging</Menu.Item>}
          {battle.status !== 'EMPTY' && (
            <Menu.Item onClick={togglePublished}>{isPublished ? 'Unpublish' : 'Publish'}</Menu.Item>
          )}
          <Menu.Item onClick={toggleVersesComplete}>
            {battle.verseIsComplete ? 'Mark verses incomplete' : 'Mark verses complete'}
          </Menu.Item>
          <Menu.Item onClick={onFeature}>Feature</Menu.Item>
          <Menu.Divider />
          <Menu.Item
            color="red"
            onClick={() => confirmDelete({ name: 'Battle', id: battle.id, deleteMutation })}
          >
            Delete
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}
