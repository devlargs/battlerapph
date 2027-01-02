import { MdAdd, MdDelete } from 'react-icons/md';
import { ActionIcon, Button, Group, Stack, Text } from '@mantine/core';
import { ReferenceFormFields } from '@/pages/Verses/components/ReferenceFormFields';
import {
  createReferenceId,
  formatReferenceSummary,
  isReferenceComplete,
  REFERENCE_KINDS_BY_SCOPE,
  type EditableVerseReference,
  type VerseReferenceScope,
} from '@/pages/Verses/lib/references';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

type ReferencesEditorProps = {
  scope: VerseReferenceScope;
  references: EditableVerseReference[];
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  currentBattleId?: string;
  sourceLineId?: number;
  sourceVerseGroupId?: string;
  highlightSpan?: { start: number; end: number };
  onChange: (references: EditableVerseReference[]) => void;
};

export function ReferencesEditor({
  scope,
  references,
  lines,
  verseGroups,
  currentBattleId,
  sourceLineId,
  sourceVerseGroupId,
  highlightSpan,
  onChange,
}: ReferencesEditorProps) {
  const scopedReferences = references.filter((reference) => {
    if (reference.scope !== scope) {
      return false;
    }

    if (scope === 'line') {
      return sourceLineId != null && reference.lineId === sourceLineId;
    }

    if (scope === 'verse-group') {
      return Boolean(sourceVerseGroupId) && reference.verseGroupId === sourceVerseGroupId;
    }

    if (scope === 'highlight') {
      return sourceLineId != null && reference.lineId === sourceLineId;
    }

    return true;
  });

  const addReference = () => {
    const defaultKind = REFERENCE_KINDS_BY_SCOPE[scope][0];
    const next: EditableVerseReference = {
      id: createReferenceId(),
      scope,
      kind: defaultKind,
      lineId: scope !== 'verse-group' ? sourceLineId : undefined,
      verseGroupId: scope === 'verse-group' ? sourceVerseGroupId : undefined,
      start: scope === 'highlight' ? highlightSpan?.start : undefined,
      end: scope === 'highlight' ? highlightSpan?.end : undefined,
    };
    onChange([...references, next]);
  };

  const updateReference = (referenceId: string, patch: Partial<EditableVerseReference>) => {
    onChange(
      references.map((reference) =>
        reference.id === referenceId ? { ...reference, ...patch } : reference
      )
    );
  };

  const removeReference = (referenceId: string) => {
    onChange(references.filter((reference) => reference.id !== referenceId));
  };

  return (
    <Stack gap="sm">
      <Group justify="space-between" align="center">
        <Text size="sm" fw={600}>
          References {scopedReferences.length > 0 ? `(${scopedReferences.length})` : ''}
        </Text>
        <Button
          size="compact-xs"
          variant="light"
          leftSection={<MdAdd size={14} />}
          onClick={addReference}
        >
          Add reference
        </Button>
      </Group>

      {scopedReferences.length === 0 ? (
        <Text size="xs" c="dimmed">
          No references yet.
        </Text>
      ) : (
        scopedReferences.map((reference) => (
          <Stack
            key={reference.id}
            gap="xs"
            p="sm"
            style={{
              border: `1px solid var(${isReferenceComplete(reference) ? '--mantine-color-default-border' : '--mantine-color-error'})`,
              borderRadius: 'var(--mantine-radius-sm)',
            }}
          >
            <Group justify="space-between" align="center" wrap="nowrap">
              <Text size="xs" c={isReferenceComplete(reference) ? 'dimmed' : 'red'}>
                {formatReferenceSummary(reference, {
                  lineLabel: (lineId) => {
                    const index = lines.findIndex((line) => line.id === lineId);
                    return index >= 0
                      ? `Line ${String(index + 1).padStart(2, '0')}`
                      : `Line ${lineId}`;
                  },
                  groupLabel: (groupId) => {
                    const group = verseGroups.find((item) => item.id === groupId);
                    return group?.label || groupId.slice(0, 8);
                  },
                })}
              </Text>
              <ActionIcon
                variant="subtle"
                color="red"
                size="sm"
                aria-label="Delete reference"
                onClick={() => removeReference(reference.id)}
              >
                <MdDelete size={14} />
              </ActionIcon>
            </Group>

            <ReferenceFormFields
              reference={reference}
              scope={scope}
              verseGroups={verseGroups}
              lines={lines}
              currentBattleId={currentBattleId}
              showsMissing
              onChange={(patch) => updateReference(reference.id, patch)}
            />
          </Stack>
        ))
      )}
    </Stack>
  );
}
