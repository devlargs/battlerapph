import { useMemo, useState } from 'react';
import { MdEdit } from 'react-icons/md';
import { Button, Checkbox, Group, Modal, Stack, Text } from '@mantine/core';
import { MultiForm } from '@/pages/Verses/components/MultiForm';
import { MultiSoundsNotice } from '@/pages/Verses/components/MultiSoundsNotice';
import {
  colorDrafts,
  keepGroups,
  updateDraft,
  type ColoredDraft,
  type DraftMulti,
} from '@/pages/Verses/lib/find-multis';
import { toHyphenPhrase } from '@/pages/Verses/lib/multis';
import {
  getRhymeColorHex,
  splitTextByRhymes,
  type EditableLineRhymeTag,
} from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import classes from './ReviewMultisModal.module.css';

type ReviewMultisModalProps = {
  opened: boolean;
  drafts: DraftMulti[];
  /** The multis the battle already has. */
  tags: EditableLineRhymeTag[];
  lines: EditableVerseLine[];
  onChange: (drafts: DraftMulti[]) => void;
  onApprove: () => void;
  onDiscard: () => void;
  onClose: () => void;
};

/** The form opens below its row, which can be past the end of the list. */
function showForm(form: HTMLElement | null) {
  const list = form?.closest('ul');
  const isTaller = form && list && form.offsetHeight > list.clientHeight;
  form?.scrollIntoView({ block: isTaller ? 'start' : 'nearest' });
}

function ReviewList({
  drafts,
  tags,
  lines,
  onChange,
}: Pick<ReviewMultisModalProps, 'drafts' | 'tags' | 'lines' | 'onChange'>) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const colored = useMemo(() => colorDrafts(drafts, tags, lines), [drafts, lines, tags]);
  const indexById = useMemo(() => new Map(lines.map((line, index) => [line.id, index])), [lines]);

  const update = (id: string, patch: Partial<DraftMulti>) =>
    onChange(updateDraft(drafts, id, patch));

  const renderItem = ({ draft, tag, partners, isPossible }: ColoredDraft) => {
    const index = indexById.get(draft.lineId);
    const line = index === undefined ? undefined : lines[index];
    if (!line) {
      return null;
    }
    const number = index! + 1;
    const phrase = toHyphenPhrase(draft.syllables);
    const describePartners = () => {
      const verb = isPossible ? 'may rhyme' : 'rhymes';
      const [first] = partners;
      if (!first) {
        return 'rhymes with no other multi';
      }
      if (first.lineId === draft.lineId) {
        return `${verb} with “${toHyphenPhrase(first.syllables)}” in this line`;
      }
      const numbers = [...new Set(partners.map((partner) => indexById.get(partner.lineId)! + 1))];
      return `${verb} with line${numbers.length > 1 ? 's' : ''} ${numbers
        .sort((a, b) => a - b)
        .join(' and ')}`;
    };
    const isEditing = editingId === draft.id;

    return (
      <li key={draft.id} className={classes.item} data-left-out={!draft.isTicked || undefined}>
        <div className={classes.row}>
          <Checkbox
            mt={3}
            size="xs"
            aria-label={`Line ${number}, ${phrase}`}
            checked={draft.isTicked}
            onChange={(event) => update(draft.id, { isTicked: event.currentTarget.checked })}
          />
          <div>
            <div className={classes.text}>
              {splitTextByRhymes(line.text, tag.syllables).map((part) =>
                part.color ? (
                  <mark
                    key={part.start}
                    className={classes.syllable}
                    data-multi-color={part.color}
                    style={{ '--rhyme-color': getRhymeColorHex(part.color) } as React.CSSProperties}
                  >
                    {part.text}
                  </mark>
                ) : (
                  part.text
                )
              )}
            </div>
            <Text size="xs" c="dimmed">
              Line {number} · {phrase} ·{' '}
              <span className={classes.sounds}>
                {draft.syllables.map((syllable) => syllable.sound).join('-')}
              </span>{' '}
              · {describePartners()}
            </Text>
          </div>
          <Button
            size="compact-xs"
            variant="subtle"
            aria-expanded={isEditing}
            aria-label={`Edit line ${number}, ${phrase}`}
            leftSection={<MdEdit size={14} />}
            onClick={() => setEditingId(isEditing ? null : draft.id)}
          >
            Edit
          </Button>
        </div>
        {isEditing ? (
          <div ref={showForm} className={classes.form}>
            <MultiForm
              line={line}
              lines={lines}
              tags={[
                ...tags,
                ...colored
                  .filter((item) => item.draft.isTicked && item.draft.id !== draft.id)
                  .map((item) => item.tag),
              ]}
              initial={tag}
              keptTags={tags}
              submitLabel="Use this"
              onCancel={() => setEditingId(null)}
              onSave={(corrected, { hasPickedColors }) => {
                update(draft.id, {
                  isTicked: true,
                  isCorrected: true,
                  syllables: keepGroups(
                    draft.syllables,
                    corrected.syllables.map(({ word, start, end, sound, color }) => ({
                      word,
                      start,
                      end,
                      sound: sound!,
                      ...(hasPickedColors ? { color } : {}),
                    }))
                  ),
                });
                setEditingId(null);
              }}
            />
          </div>
        ) : null}
      </li>
    );
  };

  return <ul className={classes.list}>{colored.map(renderItem)}</ul>;
}

/** The rough draft: what was found, for the admin to correct, leave out or approve. */
export function ReviewMultisModal({
  opened,
  drafts,
  tags,
  lines,
  onChange,
  onApprove,
  onDiscard,
  onClose,
}: ReviewMultisModalProps) {
  const tickedCount = drafts.filter((draft) => draft.isTicked).length;

  return (
    <Modal opened={opened} onClose={onClose} title="Draft multis" size="lg">
      <Stack gap="sm">
        <Text size="sm">
          Found by sound, so some are only chance. Untick the wrong ones and press Edit to fix the
          syllables, sounds or colours. None of them is on the website until you approve it. Those
          that start unticked are less certain: they come before an ending that rhymes, where many
          matches are chance.
        </Text>
        <MultiSoundsNotice />
        <ReviewList drafts={drafts} tags={tags} lines={lines} onChange={onChange} />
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
