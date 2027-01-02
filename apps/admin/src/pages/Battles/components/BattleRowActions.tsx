import { useNavigate } from 'react-router-dom';
import { Button } from '@mantine/core';
import { useDeleteBattle, type Battle } from '@/api/battles';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { GenerateVerseButton } from '@/pages/Verses/components/GenerateVerseButton';
import { useConfirmBattleFlags } from '@/pages/Verses/hooks/useConfirmBattleFlags';
import { useJudging } from '@/pages/Verses/store/useJudging';
import { confirmDelete } from '@/utils/confirmDelete';
import classes from './BattleRowActions.module.css';

interface BattleRowActionsProps {
  battle: Battle;
  onUpdate: () => void;
  onFeature: () => void;
}

/** A battle's actions, all of them as buttons; each has its own colour. */
export function BattleRowActions({ battle, onUpdate, onFeature }: BattleRowActionsProps) {
  const navigate = useNavigate();
  const openJudging = useJudging((e) => e.open);
  const confirmFlags = useConfirmBattleFlags(battle.id);
  const { mutateAsync: deleteMutation } = useDeleteBattle();
  // Transcription runs on the machine serving the console, so only the local
  // dev console offers it. `import.meta.env.DEV` is false in a build, which
  // drops the button and its code.
  const role = useCurrentUserRole();
  const canGenerateVerse = import.meta.env.DEV && role === 'superadmin';

  const publish = () =>
    confirmFlags({
      question: 'Are you sure you want to publish this verse?',
      confirm: 'Publish',
      color: 'green',
      input: { status: 'PUBLISHED' },
    });

  const unpublish = () =>
    confirmFlags({
      question: 'Are you sure you want to unpublish this verse?',
      confirm: 'Unpublish',
      color: 'gray',
      input: { status: 'IN_PROGRESS' },
    });

  return (
    <div role="group" aria-label={`Actions for ${battle.name}`} className={classes.actions}>
      <Button size="compact-xs" onClick={() => navigate(`/admin/battles/${battle.id}/verses`)}>
        Verses
      </Button>
      {canGenerateVerse && battle.status === 'EMPTY' && <GenerateVerseButton battle={battle} />}
      <Button size="compact-xs" color="yellow" autoContrast onClick={onUpdate}>
        Update
      </Button>
      <Button
        size="compact-xs"
        color="cyan"
        disabled={battle.promo}
        title={battle.promo ? 'Promo battles have no judging' : undefined}
        onClick={() => openJudging(battle)}
      >
        Judging
      </Button>
      {battle.status === 'IN_PROGRESS' && (
        <Button size="compact-xs" color="green" onClick={publish}>
          Publish
        </Button>
      )}
      {battle.status === 'PUBLISHED' && (
        <Button size="compact-xs" color="gray" onClick={unpublish}>
          Unpublish
        </Button>
      )}
      <Button size="compact-xs" color="grape" onClick={onFeature}>
        Feature
      </Button>
      <Button
        size="compact-xs"
        color="red"
        onClick={() => confirmDelete({ name: 'Battle', id: battle.id, deleteMutation })}
      >
        Delete
      </Button>
    </div>
  );
}
