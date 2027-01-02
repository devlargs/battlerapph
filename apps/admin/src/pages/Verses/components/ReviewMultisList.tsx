import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MdEdit } from 'react-icons/md';
import { Button, Checkbox, Text, Tooltip } from '@mantine/core';
import { MultiForm } from '@/pages/Verses/components/MultiForm';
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

type ReviewMultisListProps = {
  drafts: DraftMulti[];
  /** Also those that are not listed, which the listed ones can rhyme with. */
  allDrafts: DraftMulti[];
  /** The multis the battle already has. */
  tags: EditableLineRhymeTag[];
  lines: EditableVerseLine[];
  onChange: (drafts: DraftMulti[]) => void;
  onApprove: (ids: string[]) => void;
};

/** The multi pointed at, and the ones it rhymes with. */
type Pointed = {
  ids: string[];
  /** Those that cannot be seen in the list. */
  outOfSight: EditableLineRhymeTag[];
  /** Where those are shown. */
  target: HTMLElement;
};

const rhymeColor = (color: string) =>
  ({ '--rhyme-color': getRhymeColorHex(color) }) as React.CSSProperties;

/** The form opens below its row, which can be past the end of the list. */
function showForm(form: HTMLElement | null) {
  const list = form?.closest('ul');
  const isTaller = form && list && form.offsetHeight > list.clientHeight;
  form?.scrollIntoView({ block: isTaller ? 'start' : 'nearest' });
}

const findMark = (list: HTMLElement | null, id: string) =>
  list?.querySelector<HTMLElement>(`[data-multi="${id}"]`);

function isInSight(list: HTMLElement, mark: HTMLElement) {
  const view = list.getBoundingClientRect();
  const { top, bottom } = mark.getBoundingClientRect();
  return top >= view.top && bottom <= view.bottom;
}

type HighlightedTextProps = {
  text: string;
  tags: EditableLineRhymeTag[];
  /** The ids of the multis that stand out. */
  highlighted?: string;
  /** The ids of the multis that are not ticked. */
  leftOut?: string[];
};

/** The line's text with these multis; where two overlap, the first one is shown. */
function HighlightedText({ text, tags, highlighted = '', leftOut = [] }: HighlightedTextProps) {
  const shown = new Map<number, { id: string; syllable: (typeof tags)[number]['syllables'][0] }>();
  for (const { id, syllables } of tags) {
    for (const syllable of syllables) {
      const isCovered = [...shown.values()].some(
        ({ syllable: other }) => syllable.start < other.end && other.start < syllable.end
      );
      if (!isCovered) {
        shown.set(syllable.start, { id, syllable });
      }
    }
  }
  const sorted = [...shown.values()]
    .map(({ syllable }) => syllable)
    .sort((a, b) => a.start - b.start);
  return splitTextByRhymes(text, sorted).map((part) => {
    const id = part.color ? shown.get(part.start)?.id : undefined;
    return part.color ? (
      <mark
        key={part.start}
        className={classes.syllable}
        data-multi={id}
        data-multi-color={part.color}
        data-left-out={(id && leftOut.includes(id)) || undefined}
        data-highlighted={(id && highlighted.includes(id)) || undefined}
        style={rhymeColor(part.color)}
      >
        {part.text}
      </mark>
    ) : (
      part.text
    );
  });
}

function describePartners(
  { draft, partners, isPossible }: ColoredDraft,
  indexById: Map<number, number>
) {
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
}

type RowProps = {
  line: EditableVerseLine;
  indexById: Map<number, number>;
  /** All on this line. */
  items: ColoredDraft[];
  /** The ids on this line that stand out. */
  highlighted: string;
  editingId?: string;
  /** The form of `editingId`. */
  form?: ReactNode;
  onTick: (ids: string[], isTicked: boolean) => void;
  onEdit: (id: string | null) => void;
  onPoint: (item: ColoredDraft, target: HTMLElement) => void;
  onLeave: () => void;
  onGoTo: (item: ColoredDraft, target: HTMLElement) => void;
  onApprove: (item: ColoredDraft, button: HTMLElement, isKeyboard: boolean) => void;
};

/** Memoised: pointing at a rhyme must not draw hundreds of rows again. */
const ReviewRow = memo(
  ({
    line,
    indexById,
    items,
    highlighted,
    editingId,
    form,
    onTick,
    onEdit,
    onPoint,
    onLeave,
    onGoTo,
    onApprove,
  }: RowProps) => {
    const number = indexById.get(line.id)! + 1;
    const tickedCount = items.filter(({ draft }) => draft.isTicked).length;
    const isSingle = items.length === 1;
    // The ticked ones first, as those win where two overlap.
    const tags = [
      ...items.filter(({ draft }) => draft.isTicked),
      ...items.filter(({ draft }) => !draft.isTicked),
    ].map(({ tag }) => tag);

    const renderCheckbox = ({ draft }: ColoredDraft) => (
      <Checkbox
        mt={isSingle ? 3 : 0}
        size="xs"
        aria-label={`Line ${number}, ${toHyphenPhrase(draft.syllables)}`}
        checked={draft.isTicked}
        onChange={(event) => onTick([draft.id], event.currentTarget.checked)}
      />
    );

    const renderPartners = (item: ColoredDraft) => {
      const text = describePartners(item, indexById);
      if (item.partners.length === 0) {
        return text;
      }
      return (
        <button
          type="button"
          className={classes.partner}
          onMouseEnter={(event) => onPoint(item, event.currentTarget)}
          onFocus={(event) => onPoint(item, event.currentTarget)}
          onMouseLeave={onLeave}
          onBlur={onLeave}
          onClick={(event) => onGoTo(item, event.currentTarget)}
        >
          {text}
        </button>
      );
    };

    const renderDetails = (item: ColoredDraft) => (
      <Text size="xs" c="dimmed">
        {isSingle
          ? `Line ${number} · ${toHyphenPhrase(item.draft.syllables)}`
          : item.tag.syllables.map((syllable, index) => (
              <span key={syllable.start}>
                {index > 0 ? '-' : ''}
                <span className={classes.phraseSyllable} style={rhymeColor(syllable.color)}>
                  {toHyphenPhrase([syllable])}
                </span>
              </span>
            ))}{' '}
        ·{' '}
        <span className={classes.sounds}>
          {item.draft.syllables.map((syllable) => syllable.sound).join('-')}
        </span>{' '}
        · {renderPartners(item)}
      </Text>
    );

    const renderActions = (item: ColoredDraft) => {
      const { draft } = item;
      const isEditing = editingId === draft.id;
      return (
        <div className={classes.actions}>
          <Button
            size="compact-xs"
            variant="light"
            aria-label={`Approve line ${number}, ${toHyphenPhrase(draft.syllables)}`}
            data-approve
            disabled={isEditing}
            onMouseEnter={(event) => onPoint(item, event.currentTarget)}
            onFocus={(event) => onPoint(item, event.currentTarget)}
            onMouseLeave={onLeave}
            onBlur={onLeave}
            onClick={(event) => onApprove(item, event.currentTarget, event.detail === 0)}
          >
            Approve
          </Button>
          <Button
            size="compact-xs"
            variant="subtle"
            aria-expanded={isEditing}
            aria-label={`Edit line ${number}, ${toHyphenPhrase(draft.syllables)}`}
            leftSection={<MdEdit size={14} />}
            onClick={() => onEdit(isEditing ? null : draft.id)}
          >
            Edit
          </Button>
        </div>
      );
    };

    const renderForm = ({ draft }: ColoredDraft) =>
      editingId === draft.id ? (
        <div ref={showForm} className={classes.form}>
          {form}
        </div>
      ) : null;

    const text = (
      <div className={classes.text}>
        <HighlightedText
          text={line.text}
          tags={tags}
          highlighted={highlighted}
          leftOut={items.filter(({ draft }) => !draft.isTicked).map(({ draft }) => draft.id)}
        />
      </div>
    );

    return (
      <li
        className={classes.item}
        data-left-out={tickedCount === 0 || undefined}
        data-highlighted={highlighted !== '' || undefined}
      >
        {isSingle ? (
          <>
            <div className={classes.row}>
              {renderCheckbox(items[0]!)}
              <div>
                {text}
                {renderDetails(items[0]!)}
              </div>
              {renderActions(items[0]!)}
            </div>
            {renderForm(items[0]!)}
          </>
        ) : (
          <div className={classes.row}>
            <Checkbox
              mt={3}
              size="xs"
              aria-label={`All ${items.length} multis of line ${number}`}
              checked={tickedCount === items.length}
              indeterminate={tickedCount > 0 && tickedCount < items.length}
              onChange={() =>
                onTick(
                  items.map(({ draft }) => draft.id),
                  tickedCount < items.length
                )
              }
            />
            <div className={classes.line}>
              {text}
              <Text size="xs" c="dimmed">
                Line {number}
              </Text>
              {items.map((item) => (
                <div key={item.draft.id}>
                  <div className={classes.entry} data-left-out={!item.draft.isTicked || undefined}>
                    {renderCheckbox(item)}
                    {renderDetails(item)}
                    {renderActions(item)}
                  </div>
                  {renderForm(item)}
                </div>
              ))}
            </div>
          </div>
        )}
      </li>
    );
  }
);

/** The drafts to check, in transcript order. */
export function ReviewMultisList({
  drafts,
  allDrafts,
  tags,
  lines,
  onChange,
  onApprove,
}: ReviewMultisListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pointed, setPointed] = useState<Pointed | null>(null);
  const colored = useMemo(() => colorDrafts(allDrafts, tags, lines), [allDrafts, lines, tags]);
  const indexById = useMemo(() => new Map(lines.map((line, index) => [line.id, index])), [lines]);
  const rows = useMemo(() => {
    const byLineId = new Map<number, ColoredDraft[]>();
    const listedIds = new Set(drafts.map((draft) => draft.id));
    for (const item of colored.filter(({ draft }) => listedIds.has(draft.id))) {
      const { lineId } = item.draft;
      byLineId.set(lineId, [...(byLineId.get(lineId) ?? []), item]);
    }
    return [...byLineId.values()];
  }, [colored, drafts]);

  const tick = useCallback(
    (ids: string[], isTicked: boolean) =>
      onChange(ids.reduce((next, id) => updateDraft(next, id, { isTicked }), drafts)),
    [drafts, onChange]
  );
  const point = useCallback(({ draft, partners }: ColoredDraft, target: HTMLElement) => {
    const list = listRef.current;
    setPointed({
      target,
      ids: [draft.id, ...partners.map((partner) => partner.id)],
      outOfSight: partners.filter((partner) => {
        const mark = findMark(list, partner.id);
        return !mark || !isInSight(list!, mark);
      }),
    });
  }, []);
  const leave = useCallback(() => setPointed(null), []);
  const goTo = useCallback(
    (item: ColoredDraft, target: HTMLElement) => {
      for (const partner of item.partners) {
        findMark(listRef.current, partner.id)?.scrollIntoView({ block: 'nearest' });
      }
      point(item, target);
    },
    [point]
  );

  /** Where the next Approve button will be, for going on with the keyboard. */
  const nextApproveRef = useRef<number | null>(null);
  const approve = useCallback(
    ({ draft, partners }: ColoredDraft, button: HTMLElement, isKeyboard: boolean) => {
      const buttons = [...listRef.current!.querySelectorAll('[data-approve]')];
      nextApproveRef.current = isKeyboard ? buttons.indexOf(button) : null;
      // The button goes away without a mouseleave.
      setPointed(null);
      onApprove([draft.id, ...partners.map((partner) => partner.id)]);
    },
    [onApprove]
  );
  useEffect(() => {
    const index = nextApproveRef.current;
    nextApproveRef.current = null;
    if (index !== null) {
      const buttons = listRef.current!.querySelectorAll<HTMLElement>('[data-approve]');
      buttons[Math.min(index, buttons.length - 1)]?.focus();
    }
  }, [rows]);

  const renderForm = ({ draft, tag }: ColoredDraft, line: EditableVerseLine) => (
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
        onChange(
          updateDraft(drafts, draft.id, {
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
          })
        );
        setEditingId(null);
      }}
    />
  );

  return (
    <>
      <ul ref={listRef} className={classes.list}>
        {rows.map((items) => {
          const index = indexById.get(items[0]!.draft.lineId);
          const line = index === undefined ? undefined : lines[index];
          if (!line) {
            return null;
          }
          const has = (id?: string) => items.some(({ draft }) => draft.id === id);
          const edited = items.find(({ draft }) => draft.id === editingId);
          return (
            <ReviewRow
              key={line.id}
              line={line}
              indexById={indexById}
              items={items}
              highlighted={pointed ? pointed.ids.filter(has).join() : ''}
              editingId={edited?.draft.id}
              form={edited ? renderForm(edited, line) : undefined}
              onTick={tick}
              onEdit={setEditingId}
              onPoint={point}
              onLeave={leave}
              onGoTo={goTo}
              onApprove={approve}
            />
          );
        })}
      </ul>
      {pointed && pointed.outOfSight.length > 0 ? (
        <Tooltip
          opened
          multiline
          position="bottom"
          maw={420}
          target={pointed.target}
          classNames={{ tooltip: classes.preview }}
          label={pointed.outOfSight.map((tag) => {
            const index = indexById.get(tag.lineId)!;
            return (
              <div key={tag.id} className={classes.previewLine}>
                <div>Line {index + 1}</div>
                <HighlightedText text={lines[index]!.text} tags={[tag]} />
              </div>
            );
          })}
        />
      ) : null}
    </>
  );
}
