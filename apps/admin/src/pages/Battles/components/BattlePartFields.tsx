import { NumberInput, Select, Stack } from '@mantine/core';
import { useEventMainBattlesQuery } from '@/api/battles';

interface BattlePartFieldsProps {
  eventId: string;
  /** The battle being edited (left out of the choices); absent when creating. */
  battleId?: string;
  partOf: string;
  partNumber: number | null;
  disabled?: boolean;
  onChange: (next: { partOf: string; partNumber: number | null }) => void;
}

/**
 * "Part of" for early battles uploaded as several videos: picks the main
 * battle (part 1) from the same event, and this video's part number. Not for
 * rematches, which are separate battles.
 */
export function BattlePartFields({
  eventId,
  battleId,
  partOf,
  partNumber,
  disabled,
  onChange,
}: BattlePartFieldsProps) {
  const { data: mains = [], isFetching } = useEventMainBattlesQuery(eventId, battleId, {
    enabled: Boolean(eventId),
  });

  return (
    <Stack gap="xs">
      <Select
        label="Part of"
        description="Only for one battle uploaded as several videos (early pt. 1 / pt. 2 uploads), not for rematches. The result goes on part 1."
        placeholder={eventId ? 'Not a part (leave empty)' : 'Pick the event first'}
        data={mains.map((battle) => ({ value: battle.id, label: battle.name }))}
        value={partOf || null}
        onChange={(value) =>
          onChange({ partOf: value ?? '', partNumber: value ? (partNumber ?? 2) : null })
        }
        searchable
        clearable
        nothingFoundMessage={isFetching ? 'Loading…' : 'No other battles in this event'}
        disabled={disabled || !eventId}
      />
      {partOf ? (
        <NumberInput
          label="Part number"
          min={2}
          max={20}
          allowDecimal={false}
          value={partNumber ?? 2}
          onChange={(value) =>
            onChange({ partOf, partNumber: typeof value === 'number' ? value : 2 })
          }
          disabled={disabled}
          required
        />
      ) : null}
    </Stack>
  );
}
