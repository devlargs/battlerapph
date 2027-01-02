import type { ReactNode } from 'react';
import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import { MultiSoundsNotice } from '@/pages/Verses/components/MultiSoundsNotice';
import { ReviewMultisList } from '@/pages/Verses/components/ReviewMultisList';
import type { DraftMulti } from '@/pages/Verses/lib/find-multis';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

type ReviewMultisModalProps = {
  opened: boolean;
  drafts: DraftMulti[];
  /** Also those that are not under review, which these can rhyme with. */
  allDrafts: DraftMulti[];
  /** The multis the battle already has. */
  tags: EditableLineRhymeTag[];
  lines: EditableVerseLine[];
  onChange: (drafts: DraftMulti[]) => void;
  /** Whether what was approved is saved. */
  status: ReactNode;
  onApproveSome: (ids: string[]) => void;
  /** Approves the ticked ones. */
  onApprove: () => void;
  onDiscard: () => void;
  onClose: () => void;
};

/** The rough draft: what was found, for the admin to correct, leave out or approve. */
export function ReviewMultisModal({
  opened,
  drafts,
  allDrafts,
  tags,
  lines,
  onChange,
  status,
  onApproveSome,
  onApprove,
  onDiscard,
  onClose,
}: ReviewMultisModalProps) {
  const tickedCount = drafts.filter((draft) => draft.isTicked).length;

  return (
    <Modal opened={opened} onClose={onClose} title="Draft multis" size="lg">
      <Stack gap="sm">
        <Text size="sm">
          Found by sound, so some are only chance, mostly those that start unticked. Approve saves
          one right away together with what it rhymes with, which is highlighted when you point at
          it. Edit fixes the syllables, sounds or colours. Nothing is on the website until you
          approve it.
        </Text>
        <MultiSoundsNotice />
        <ReviewMultisList
          drafts={drafts}
          allDrafts={allDrafts}
          tags={tags}
          lines={lines}
          onChange={onChange}
          onApprove={onApproveSome}
        />
        <Group justify="space-between" gap="xs">
          <Button variant="subtle" color="red" onClick={onDiscard}>
            Discard all
          </Button>
          <Text size="sm" c="dimmed">
            {status}
          </Text>
          <Button disabled={tickedCount === 0} onClick={onApprove}>
            Approve {tickedCount.toLocaleString()} and save
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
