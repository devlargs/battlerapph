import { useState } from 'react';
import { Alert, Badge, Button, Group, Stack, Text, Tooltip } from '@mantine/core';
import { useBattleChangeSince, useOtherEditors } from '@/api/battleLive';

const names = (list: { name: string }[]) => list.map((editor) => editor.name).join(', ');

/** Small marker on a battle's row naming the other admins who have it open. */
export function BattleEditorsBadge({ battleId }: { battleId: string }) {
  const editors = useOtherEditors(battleId);
  if (editors.length === 0) {
    return null;
  }
  return (
    <Tooltip label={`Open by ${names(editors)}`}>
      <Badge size="xs" color="orange" variant="light" ml={6}>
        {editors.length === 1 ? editors[0].name : `${editors.length} admins`} editing
      </Badge>
    </Tooltip>
  );
}

type BattleLiveNoticeProps = {
  battleId: string;
  /** The verse editor: verse saves by others need a reload before saving. */
  verses?: boolean;
  onReload?: () => void;
};

/**
 * Who else has this battle open, and what another admin saved since it was
 * opened here. Shown in the battle drawer and the verse editor.
 */
export function BattleLiveNotice({ battleId, verses = false, onReload }: BattleLiveNoticeProps) {
  const [openedAt] = useState(() => Date.now());
  const editors = useOtherEditors(battleId);
  const change = useBattleChangeSince(battleId, openedAt);
  const by = change?.byName || 'Another admin';
  const versesSaved = verses && change?.versesChanged;

  if (editors.length === 0 && !change) {
    return null;
  }

  return (
    <Stack gap="xs">
      {editors.length > 0 && (
        <Alert color="orange" variant="light" p="xs">
          <Text size="sm">
            {names(editors)} {editors.length === 1 ? 'is' : 'are'} also editing this battle.
          </Text>
        </Alert>
      )}
      {change && (
        <Alert color={versesSaved ? 'red' : 'blue'} variant="light" p="xs">
          <Group justify="space-between" wrap="nowrap" gap="sm">
            <Text size="sm">
              {change.op === 'delete'
                ? `${by} deleted this battle.`
                : versesSaved
                  ? `${by} saved the verses of this battle. Reload to get them before saving (unsaved changes here will be lost); saving now will be refused.`
                  : `${by} updated this battle.`}
            </Text>
            {versesSaved && onReload && (
              <Button size="compact-xs" color="red" variant="light" onClick={onReload}>
                Reload
              </Button>
            )}
          </Group>
        </Alert>
      )}
    </Stack>
  );
}
