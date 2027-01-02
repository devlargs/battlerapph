import { Button, Group, Modal, SegmentedControl, Stack, Text } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import { MultiSoundsNotice } from '@/pages/Verses/components/MultiSoundsNotice';
import { ReviewMultisList, type ReviewView } from '@/pages/Verses/components/ReviewMultisList';
import type { DraftMulti } from '@/pages/Verses/lib/find-multis';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import classes from './ReviewMultisModal.module.css';

type ReviewMultisModalProps = {
  opened: boolean;
  drafts: DraftMulti[];
  /** Also those that are not under review, which these can rhyme with. */
  allDrafts: DraftMulti[];
  /** The multis the battle already has. */
  tags: EditableLineRhymeTag[];
  lines: EditableVerseLine[];
  onChange: (drafts: DraftMulti[]) => void;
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
  onApprove,
  onDiscard,
  onClose,
}: ReviewMultisModalProps) {
  const [savedView, setView] = useLocalStorage<ReviewView>({
    key: 'review-multis-view',
    defaultValue: 'line',
    getInitialValueInEffect: false,
  });
  const view: ReviewView = savedView === 'single' ? 'single' : 'line';
  const tickedCount = drafts.filter((draft) => draft.isTicked).length;

  return (
    <Modal opened={opened} onClose={onClose} title="Draft multis" size="lg">
      <Stack gap="sm">
        <Text size="sm">
          Found by sound, so some are only chance. Untick the wrong ones and press Edit to fix the
          syllables, sounds or colours. None of them is on the website until you approve it. Those
          that start unticked are less certain: they come before an ending that rhymes, where many
          matches are chance. Point at what a multi rhymes with to see it in the list.
        </Text>
        <MultiSoundsNotice />
        <SegmentedControl
          size="xs"
          aria-label="View"
          className={classes.view}
          data={[
            { label: 'By line', value: 'line' },
            { label: 'One by one', value: 'single' },
          ]}
          value={view}
          onChange={(value) => setView(value as ReviewView)}
        />
        <ReviewMultisList
          view={view}
          drafts={drafts}
          allDrafts={allDrafts}
          tags={tags}
          lines={lines}
          onChange={onChange}
        />
        <Group justify="space-between" gap="xs">
          <Button variant="subtle" color="red" onClick={onDiscard}>
            Discard all
          </Button>
          <Button disabled={tickedCount === 0} onClick={onApprove}>
            Approve {tickedCount.toLocaleString()} and save
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
