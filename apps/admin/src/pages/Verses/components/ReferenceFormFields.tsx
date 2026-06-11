import { Select, Stack, Text, TextInput, type SelectProps } from '@mantine/core';
import { BattleSingleSelect } from '@/components/@lib/select/BattleSingleSelect/BattleSingleSelect';
import { EmceeSingleSelect } from '@/components/@lib/select/EmceeSingleSelect/EmceeSingleSelect';
import { EventSelect } from '@/components/@lib/select/EventSelect/EventSelect';
import { LeagueSelect } from '@/components/@lib/select/LeagueSelect/LeagueSelect';
import { TargetLineReferenceFields } from '@/pages/Verses/components/TargetLineReferenceFields';
import { VerseGroupSearchSelect } from '@/components/@lib/select/VerseGroupSearchSelect/VerseGroupSearchSelect';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import {
  REFERENCE_KIND_LABELS,
  REFERENCE_KINDS_BY_SCOPE,
  type EditableVerseReference,
  type VerseReferenceKind,
  type VerseReferenceScope,
} from '@/pages/Verses/lib/references';

type ReferenceFormFieldsProps = {
  reference: EditableVerseReference;
  scope: VerseReferenceScope;
  verseGroups: EditableVerseGroup[];
  lines?: EditableVerseLine[];
  currentBattleId?: string;
  onChange: (patch: Partial<EditableVerseReference>) => void;
  /** Keep select dropdowns inside the parent popover so search inputs stay focusable */
  embedDropdowns?: boolean;
};

const EMBEDDED_COMBOBOX_PROPS: SelectProps['comboboxProps'] = {
  withinPortal: false,
};

export function ReferenceFormFields({
  reference,
  scope,
  verseGroups,
  lines = [],
  currentBattleId,
  onChange,
  embedDropdowns = false,
}: ReferenceFormFieldsProps) {
  const comboboxProps = embedDropdowns ? EMBEDDED_COMBOBOX_PROPS : undefined;
  const kindOptions = REFERENCE_KINDS_BY_SCOPE[scope].map((kind) => ({
    value: kind,
    label: REFERENCE_KIND_LABELS[kind],
  }));

  const localGroupOptions = verseGroups.map((group, index) => ({
    id: group.id,
    label: group.label || `Group ${index + 1}`,
  }));

  const handleKindChange = (value: string | null) => {
    if (!value) {
      return;
    }

    onChange({
      kind: value as VerseReferenceKind,
      targetLineId: undefined,
      targetLineUid: undefined,
      targetVerseGroupId: undefined,
      targetEmceeId: undefined,
      targetLeagueId: undefined,
      targetBattleId: undefined,
      targetEventId: undefined,
      externalLabel: undefined,
      externalUrl: undefined,
    });
  };

  return (
    <Stack gap="sm">
      <Select
        label="Reference type"
        data={kindOptions}
        value={reference.kind}
        onChange={handleKindChange}
        comboboxProps={comboboxProps}
      />

      {reference.kind === 'line-reference' || reference.kind === 'line-parody' ? (
        <TargetLineReferenceFields
          reference={reference}
          currentBattleId={currentBattleId}
          localLines={lines}
          comboboxProps={comboboxProps}
          onChange={onChange}
        />
      ) : null}

      {reference.kind === 'line-verse-group' ||
      reference.kind === 'highlight-verse-group' ||
      reference.kind === 'verse-group-parody' ? (
        <VerseGroupSearchSelect
          value={reference.targetVerseGroupId ?? ''}
          currentBattleId={currentBattleId}
          localGroups={localGroupOptions}
          comboboxProps={comboboxProps}
          onChange={(value) => onChange({ targetVerseGroupId: value ?? undefined })}
        />
      ) : null}

      {reference.kind === 'highlight-emcee' ? (
        <EmceeSingleSelect
          label="Emcee"
          name="targetEmceeId"
          required={false}
          error={undefined}
          onBlur={() => {}}
          value={reference.targetEmceeId ?? ''}
          onChange={(value) => onChange({ targetEmceeId: value ?? undefined })}
          comboboxProps={comboboxProps}
        />
      ) : null}

      {reference.kind === 'highlight-league' ? (
        <LeagueSelect
          name="targetLeagueId"
          required={false}
          error={undefined}
          onBlur={() => {}}
          value={reference.targetLeagueId ?? ''}
          onChange={(value) => onChange({ targetLeagueId: value ?? undefined })}
          comboboxProps={comboboxProps}
        />
      ) : null}

      {reference.kind === 'highlight-battle' ? (
        <BattleSingleSelect
          label="Battle"
          name="targetBattleId"
          required={false}
          error={undefined}
          onBlur={() => {}}
          value={reference.targetBattleId ?? ''}
          onChange={(value) => onChange({ targetBattleId: value ?? undefined })}
          comboboxProps={comboboxProps}
        />
      ) : null}

      {reference.kind === 'highlight-event' ? (
        <EventSelect
          name="targetEventId"
          required={false}
          error={undefined}
          onBlur={() => {}}
          value={reference.targetEventId ?? ''}
          onChange={(value) => onChange({ targetEventId: value ?? undefined })}
          comboboxProps={comboboxProps}
        />
      ) : null}

      {reference.kind === 'external' ? (
        <>
          <TextInput
            label="Label"
            placeholder="e.g. Original song, news article..."
            value={reference.externalLabel ?? ''}
            onChange={(event) =>
              onChange({ externalLabel: event.currentTarget.value })
            }
          />
          <TextInput
            label="URL"
            placeholder="https://..."
            value={reference.externalUrl ?? ''}
            onChange={(event) => onChange({ externalUrl: event.currentTarget.value })}
          />
        </>
      ) : null}

      {scope === 'highlight' ? (
        <Text size="xs" c="dimmed">
          Highlight span: {reference.start ?? 0}–{reference.end ?? 0}
        </Text>
      ) : null}
    </Stack>
  );
}
