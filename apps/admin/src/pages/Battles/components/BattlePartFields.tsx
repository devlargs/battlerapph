import { formatIsoDate } from '@battlerapph/utils';
import { NumberInput, Select, Stack } from '@mantine/core';
import { useEventMainBattlesQuery } from '@/api/battles';
import { useEventDateQuery } from '@/api/events';

/** Years when battles were uploaded split into several videos. */
const PART_YEARS = ['2010', '2011'];

/** Whether an event date (ISO timestamp) falls in 2010–2011, Philippine time. */
export const isPartYear = (date: string | null | undefined) =>
  PART_YEARS.includes(formatIsoDate(date).slice(0, 4));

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
 * rematches, which are separate battles. Shown only for events held in
 * 2010–2011, or when the battle is already a part (so it can be unlinked).
 */
export function BattlePartFields({
  eventId,
  battleId,
  partOf,
  partNumber,
  disabled,
  onChange,
}: BattlePartFieldsProps) {
  const { data: eventDate } = useEventDateQuery(eventId, { enabled: Boolean(eventId) });
  const visible = Boolean(partOf) || (Boolean(eventId) && isPartYear(eventDate));
  const { data: mains = [], isFetching } = useEventMainBattlesQuery(eventId, battleId, {
    enabled: Boolean(eventId) && visible,
  });

  if (!visible) {
    return null;
  }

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
