import { useMemo } from 'react';
import { Select, type SelectProps } from '@mantine/core';
import { useBattleVersesQuery } from '@/api/battles';
import { BattleSingleSelect } from '@/components/@lib/select/BattleSingleSelect/BattleSingleSelect';
import type { EditableVerseReference } from '@/pages/Verses/lib/references';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

type TargetLineReferenceFieldsProps = {
  reference: EditableVerseReference;
  currentBattleId?: string;
  localLines?: EditableVerseLine[];
  onChange: (patch: Partial<EditableVerseReference>) => void;
  comboboxProps?: SelectProps['comboboxProps'];
  battleError?: string;
  lineError?: string;
};

function buildLineOptions(
  verses: Array<{ id: number; text: string; hidden?: boolean }>
): { value: string; label: string }[] {
  return verses.map((line, index) => ({
    value: String(line.id),
    label: `${String(index + 1).padStart(2, '0')} · ${line.text.slice(0, 48)}${line.text.length > 48 ? '…' : ''}${line.hidden ? ' (hidden)' : ''}`,
  }));
}

export function TargetLineReferenceFields({
  reference,
  currentBattleId,
  localLines = [],
  onChange,
  comboboxProps,
  battleError,
  lineError,
}: TargetLineReferenceFieldsProps) {
  const selectedBattleId = reference.targetBattleId?.trim() ?? '';

  const isCurrentBattle = Boolean(
    currentBattleId && selectedBattleId && selectedBattleId === currentBattleId
  );

  const { data, isLoading } = useBattleVersesQuery(selectedBattleId, {
    enabled: Boolean(selectedBattleId) && !isCurrentBattle,
  });

  const targetLines = useMemo(() => {
    if (!selectedBattleId) {
      return [];
    }

    if (isCurrentBattle) {
      return localLines.map((line) => ({
        id: line.id,
        uid: line.uid,
        text: line.text,
        hidden: line.hidden,
      }));
    }

    return (data?.verses ?? []).map((line) => ({
      id: line.id,
      uid: line.uid ?? undefined,
      text: line.text,
      hidden: line.hidden,
    }));
  }, [data?.verses, isCurrentBattle, localLines, selectedBattleId]);

  const lineOptions = buildLineOptions(targetLines);
  const linesLoading = Boolean(selectedBattleId) && !isCurrentBattle && isLoading;

  return (
    <>
      <BattleSingleSelect
        label="Target battle"
        name="targetBattleId"
        required={false}
        error={battleError}
        onBlur={() => {}}
        value={selectedBattleId}
        placeholder="Search and select battle"
        comboboxProps={comboboxProps}
        onChange={(value) => {
          if (!value) {
            onChange({
              targetBattleId: undefined,
              targetLineId: undefined,
              targetLineUid: undefined,
            });
            return;
          }

          onChange({
            targetBattleId: value,
            targetLineId: undefined,
            targetLineUid: undefined,
          });
        }}
      />

      <Select
        label="Target line"
        placeholder={
          selectedBattleId
            ? linesLoading
              ? 'Loading lines…'
              : 'Select line'
            : 'Select a battle first'
        }
        data={lineOptions}
        error={lineError}
        value={reference.targetLineId != null ? String(reference.targetLineId) : null}
        searchable
        disabled={!selectedBattleId || linesLoading}
        comboboxProps={comboboxProps}
        onChange={(value) => {
          if (!value || !selectedBattleId) {
            onChange({ targetLineId: undefined, targetLineUid: undefined });
            return;
          }

          const lineId = Number(value);
          const line = targetLines.find((item) => item.id === lineId);

          onChange({
            targetBattleId: selectedBattleId,
            targetLineId: lineId,
            targetLineUid: line?.uid,
          });
        }}
      />
    </>
  );
}
