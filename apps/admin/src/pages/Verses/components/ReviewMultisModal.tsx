import { useMemo, type ReactNode } from 'react';
import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import { MultiSoundsNotice } from '@/pages/Verses/components/MultiSoundsNotice';
import { ReviewMultisList } from '@/pages/Verses/components/ReviewMultisList';
import { colorDrafts, tickAll, type DraftMulti } from '@/pages/Verses/lib/find-multis';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

type ReviewProps = {
  drafts: DraftMulti[];
  /** Also those that are not under review, which these can rhyme with. */
  allDrafts: DraftMulti[];
  /** The multis the battle already has. */
  tags: EditableLineRhymeTag[];
  lines: EditableVerseLine[];
  onChange: (drafts: DraftMulti[]) => void;
  /** Whether what was approved is saved. */
  status: ReactNode;
  /** One multi with what it rhymes with. */
  onApproveOne: (ids: string[]) => void;
  onApproveMany: (ids: string[]) => void;
  onDiscard: () => void;
};

function Review({
  drafts,
  allDrafts,
  tags,
  lines,
  onChange,
  status,
  onApproveOne,
  onApproveMany,
  onDiscard,
}: ReviewProps) {
  const colored = useMemo(() => colorDrafts(allDrafts, tags, lines), [allDrafts, lines, tags]);
  const ticked = drafts.filter((draft) => draft.isTicked).map((draft) => draft.id);
  const certainIds = new Set(colored.filter((item) => item.isCertain).map((item) => item.draft.id));
  const certain = ticked.filter((id) => certainIds.has(id));

  return (
    <Stack gap="sm">
      <Text size="sm">
        “Rhymes with” is at least 95% certain. “May rhyme with” has the same vowels but can be
        chance, so check those. Approve saves one right away together with what it rhymes with,
        which is highlighted when you point at it. Nothing is on the website until you approve it.
      </Text>
      <MultiSoundsNotice />
      <Group gap="xs">
        <Text size="sm" c="dimmed">
          {ticked.length.toLocaleString()} of {drafts.length.toLocaleString()} ticked
        </Text>
        <Button
          size="compact-sm"
          variant="subtle"
          disabled={ticked.length === drafts.length}
          onClick={() => onChange(tickAll(drafts, true))}
        >
          Select all
        </Button>
        <Button
          size="compact-sm"
          variant="subtle"
          disabled={ticked.length === 0}
          onClick={() => onChange(tickAll(drafts, false))}
        >
          Deselect all
        </Button>
      </Group>
      <ReviewMultisList
        drafts={drafts}
        colored={colored}
        tags={tags}
        lines={lines}
        onChange={onChange}
        onApprove={onApproveOne}
      />
      <Text size="sm" c="dimmed" mih="1.55em">
        {status}
      </Text>
      <Group justify="space-between" gap="xs">
        <Button variant="subtle" color="red" onClick={onDiscard}>
          Discard all
        </Button>
        <Group gap="xs">
          {ticked.length > certain.length ? (
            <Button variant="default" onClick={() => onApproveMany(ticked)}>
              Approve {ticked.length.toLocaleString()} ticked
            </Button>
          ) : null}
          <Button disabled={certain.length === 0} onClick={() => onApproveMany(certain)}>
            Approve all “rhymes with” ({certain.length.toLocaleString()})
          </Button>
        </Group>
      </Group>
    </Stack>
  );
}

/** The rough draft: what was found, for the admin to correct, leave out or approve. */
export function ReviewMultisModal({
  opened,
  onClose,
  ...review
}: ReviewProps & { opened: boolean; onClose: () => void }) {
  return (
    <Modal opened={opened} onClose={onClose} title="Draft multis" size="lg">
      <Review {...review} />
    </Modal>
  );
}
