import { useCallback, useEffect, useRef, useState } from 'react';
import { MdDelete, MdErrorOutline, MdLink } from 'react-icons/md';
import { Alert, Button, Group, Popover, Text, Textarea } from '@mantine/core';
import { MultiForm } from '@/pages/Verses/components/MultiForm';
import { ReferenceFormFields } from '@/pages/Verses/components/ReferenceFormFields';
import { useVerseGroupNameOf } from '@/pages/Verses/hooks/useVerseGroupNameOf';
import {
  createReferenceId,
  findSameEmceeReference,
  formatReferenceSummary,
  getMissingTargets,
  isReferenceComplete,
  listMissingTargets,
  REFERENCE_KIND_LABELS,
  REFERENCE_KINDS_BY_SCOPE,
  type EditableVerseReference,
} from '@/pages/Verses/lib/references';
import {
  getRhymeColorHex,
  splitTextByRhymes,
  type EditableLineRhymeTag,
  type EditableRhymeSyllable,
} from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import classes from './LineTextHighlightField.module.css';

type LineTextHighlightFieldProps = {
  line: EditableVerseLine;
  textInputId: string;
  currentBattleId?: string;
  verseGroups: EditableVerseGroup[];
  lines: EditableVerseLine[];
  rhymeSyllables?: EditableRhymeSyllable[];
  /** Every multi of the battle; set while highlighting text tags a multi. */
  multiTags?: EditableLineRhymeTag[];
  /** Every reference of the battle. */
  allReferences: EditableVerseReference[];
  lineReferences: EditableVerseReference[];
  highlightReferences: EditableVerseReference[];
  onTextChange: (text: string) => void;
  onTextKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onTextPaste: (event: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  onMultiSave: (tag: EditableLineRhymeTag) => void;
  onHighlightReferenceSave: (reference: EditableVerseReference) => void;
  onHighlightReferenceRemove: (referenceId: string) => void;
  onOpenLineReferences: () => void;
};

type SelectionState = {
  start: number;
  end: number;
  text: string;
};

/** A chip of a reference that stops the save stands out from the finished ones. */
const getChipLook = (reference: EditableVerseReference, color: string) =>
  isReferenceComplete(reference)
    ? { variant: 'light', color }
    : { variant: 'filled', color: 'red', leftSection: <MdErrorOutline size={14} /> };

function isInsideHighlightReferenceUi(target: HTMLElement, textInputId: string) {
  if (target.closest('[data-highlight-reference-popover]')) {
    return true;
  }

  if (target.closest('[data-highlight-reference-chip]')) {
    return true;
  }

  const textarea = document.getElementById(textInputId);
  if (textarea?.contains(target)) {
    return true;
  }

  return false;
}

export function LineTextHighlightField({
  line,
  textInputId,
  currentBattleId,
  verseGroups,
  lines,
  rhymeSyllables,
  multiTags,
  allReferences,
  lineReferences,
  highlightReferences,
  onTextChange,
  onTextKeyDown,
  onTextPaste,
  onMultiSave,
  onHighlightReferenceSave,
  onHighlightReferenceRemove,
  onOpenLineReferences,
}: LineTextHighlightFieldProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [popoverOpened, setPopoverOpened] = useState(false);
  const [draftReference, setDraftReference] = useState<EditableVerseReference | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const verseGroupNameOf = useVerseGroupNameOf(verseGroups, [
    ...lineReferences,
    ...highlightReferences,
  ]);

  const readSelection = useCallback(() => {
    const element = textareaRef.current;
    if (!element) {
      return null;
    }

    const start = element.selectionStart;
    const end = element.selectionEnd;
    if (start === end) {
      return null;
    }

    const text = line.text.slice(start, end);
    if (!text.trim()) {
      return null;
    }

    return { start, end, text };
  }, [line.text]);

  const openCreatePopover = useCallback(
    (nextSelection: SelectionState) => {
      setSelection(nextSelection);
      setDraftReference({
        id: createReferenceId(),
        scope: 'highlight',
        kind: REFERENCE_KINDS_BY_SCOPE.highlight[0],
        lineId: line.id,
        start: nextSelection.start,
        end: nextSelection.end,
      });
      setIsEditing(false);
      setPopoverOpened(true);
    },
    [line.id]
  );

  const openEditPopover = useCallback(
    (reference: EditableVerseReference) => {
      if (reference.start == null || reference.end == null) {
        return;
      }

      setSelection({
        start: reference.start,
        end: reference.end,
        text: line.text.slice(reference.start, reference.end),
      });
      setDraftReference({ ...reference });
      setIsEditing(true);
      setPopoverOpened(true);
    },
    [line.text]
  );

  const handleTextareaMouseUp = useCallback(() => {
    if (popoverOpened && draftReference) {
      return;
    }

    const nextSelection = readSelection();
    if (!nextSelection) {
      return;
    }

    if (multiTags) {
      setSelection(nextSelection);
      setPopoverOpened(true);
      return;
    }

    openCreatePopover(nextSelection);
  }, [draftReference, multiTags, openCreatePopover, popoverOpened, readSelection]);

  const closePopover = useCallback(() => {
    setPopoverOpened(false);
    setDraftReference(null);
    setSelection(null);
    setIsEditing(false);
  }, []);

  useEffect(() => {
    if (!popoverOpened) {
      return;
    }

    const handleDocumentMouseDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isInsideHighlightReferenceUi(target, textInputId)) {
        return;
      }

      closePopover();
    };

    document.addEventListener('mousedown', handleDocumentMouseDown);
    return () => document.removeEventListener('mousedown', handleDocumentMouseDown);
  }, [closePopover, popoverOpened, textInputId]);

  const sameEmceeReference = draftReference
    ? findSameEmceeReference(allReferences, draftReference)
    : undefined;
  const sameEmceeLineIndex = lines.findIndex((item) => item.id === sameEmceeReference?.lineId);

  const missingTargets = draftReference ? getMissingTargets(draftReference) : [];
  const canSaveReference = !sameEmceeReference && missingTargets.length === 0;

  const handleSaveReference = () => {
    if (!draftReference || !canSaveReference) {
      return;
    }

    onHighlightReferenceSave(draftReference);
    closePopover();
  };

  const handleDeleteReference = () => {
    if (!draftReference) {
      return;
    }

    onHighlightReferenceRemove(draftReference.id);
    closePopover();
  };

  return (
    <div className={classes.wrap}>
      <div className={classes.field}>
        {rhymeSyllables ? (
          <div className={`${classes.text} ${classes.rhymes}`} aria-hidden>
            {splitTextByRhymes(line.text, rhymeSyllables).map((part) =>
              part.color ? (
                <mark
                  key={part.start}
                  className={classes.rhyme}
                  data-rhyme-color={part.color}
                  style={{ '--rhyme-color': getRhymeColorHex(part.color) } as React.CSSProperties}
                >
                  {part.text}
                </mark>
              ) : (
                part.text
              )
            )}
          </div>
        ) : null}
        <Popover
          opened={popoverOpened && (draftReference !== null || multiTags !== undefined)}
          position="top"
          withArrow
          shadow="md"
          withinPortal
          closeOnClickOutside={false}
          trapFocus={false}
        >
          <Popover.Target>
            <Textarea
              ref={textareaRef}
              id={textInputId}
              size="sm"
              variant="unstyled"
              autosize
              minRows={1}
              value={line.text}
              placeholder="Type lyrics..."
              onChange={(event) => onTextChange(event.currentTarget.value)}
              onKeyDown={onTextKeyDown}
              onPaste={onTextPaste}
              onMouseUp={handleTextareaMouseUp}
              classNames={{ input: classes.text }}
            />
          </Popover.Target>

          <Popover.Dropdown
            data-highlight-reference-popover
            p="sm"
            maw={360}
            onMouseDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                closePopover();
              }
            }}
          >
            {multiTags && selection && !draftReference ? (
              <MultiForm
                key={`${selection.start}-${selection.end}`}
                line={line}
                lines={lines}
                tags={multiTags}
                highlight={selection}
                onSave={(tag) => {
                  onMultiSave(tag);
                  closePopover();
                }}
                onCancel={closePopover}
              />
            ) : null}
            {draftReference && selection ? (
              <>
                <Text size="sm" mb="sm">
                  {isEditing ? 'Edit highlight reference for ' : 'Add highlight reference for '}
                  <Text span fw={700}>
                    “{selection.text}”
                  </Text>
                </Text>
                <ReferenceFormFields
                  reference={draftReference}
                  scope="highlight"
                  verseGroups={verseGroups}
                  lines={lines}
                  currentBattleId={currentBattleId}
                  embedDropdowns
                  showsMissing={isEditing}
                  onChange={(patch) =>
                    setDraftReference((current) => (current ? { ...current, ...patch } : current))
                  }
                />
                {sameEmceeReference ? (
                  <Alert color="red" variant="light" p="xs" mt="sm">
                    <Text size="sm">
                      This emcee was already referenced
                      {sameEmceeLineIndex >= 0 ? ` on line ${sameEmceeLineIndex + 1}` : ''}. An
                      emcee can only be referenced once per battle.
                    </Text>
                  </Alert>
                ) : null}
                {missingTargets.length > 0 ? (
                  <Text size="xs" c={isEditing ? 'red' : 'dimmed'} mt="sm">
                    No {listMissingTargets(missingTargets)} yet.
                  </Text>
                ) : null}
                <Group gap="xs" mt="sm" grow>
                  {isEditing ? (
                    <Button
                      size="xs"
                      variant="light"
                      color="red"
                      leftSection={<MdDelete size={14} />}
                      onClick={handleDeleteReference}
                    >
                      Delete
                    </Button>
                  ) : null}
                  <Button
                    size="xs"
                    leftSection={<MdLink size={14} />}
                    disabled={!canSaveReference}
                    onClick={handleSaveReference}
                  >
                    {isEditing ? 'Save changes' : 'Add highlight reference'}
                  </Button>
                </Group>
              </>
            ) : null}
          </Popover.Dropdown>
        </Popover>
      </div>

      {lineReferences.length > 0 ? (
        <div className={classes.lineReferenceChips} data-row-control>
          {lineReferences.map((reference) => (
            <Button
              key={reference.id}
              size="compact-xs"
              {...getChipLook(reference, 'orange')}
              className={classes.lineReferenceChip}
              data-line-reference-chip
              onClick={(event) => {
                event.stopPropagation();
                onOpenLineReferences();
              }}
            >
              {REFERENCE_KIND_LABELS[reference.kind]} ·{' '}
              {formatReferenceSummary(reference, {
                lineLabel: (lineId) => {
                  const index = lines.findIndex((item) => item.id === lineId);
                  return index >= 0
                    ? `Line ${String(index + 1).padStart(2, '0')}`
                    : `Line ${lineId}`;
                },
                groupLabel: verseGroupNameOf,
              })}
            </Button>
          ))}
        </div>
      ) : null}

      {highlightReferences.length > 0 ? (
        <div className={classes.highlightChips}>
          {highlightReferences.map((reference) => {
            const label =
              reference.start != null && reference.end != null
                ? line.text.slice(reference.start, reference.end)
                : 'Highlight';

            return (
              <Button
                key={reference.id}
                size="compact-xs"
                {...getChipLook(reference, 'yellow')}
                className={classes.highlightChip}
                data-highlight-reference-chip
                onClick={() => openEditPopover(reference)}
              >
                {label} · {formatReferenceSummary(reference, { groupLabel: verseGroupNameOf })}
              </Button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
