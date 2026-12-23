import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Group,
  Input,
  Modal,
  SegmentedControl,
  Select,
  Stack,
  Text,
} from '@mantine/core';
import { useEmceesByIdsQuery } from '@/api/emcees';
import {
  useSaveTournamentMatch,
  useTournamentBattleOptionsQuery,
  type TournamentBracket,
} from '@/api/tournaments';
import { EmceeSingleSelect } from '@/components/@lib/select/EmceeSingleSelect';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';
import {
  battleResultSide,
  indexMatches,
  isLocked,
  matchSides,
  matchTitle,
  sameEmcees,
  teamSize,
  type Side,
} from '../lib/bracket';

interface MatchModalProps {
  bracket: TournamentBracket;
  round: number;
  position: number;
  onClose: () => void;
}

const SIDE_LABELS = { 1: 'Top', 2: 'Bottom' } as const;

const pad = (ids: string[], size: number) =>
  Array.from({ length: size }, (_, index) => ids[index] ?? '');

export function MatchModal({ bracket, round, position, onClose }: MatchModalProps) {
  const { tournament, matches, entrants, aliases } = bracket;
  const team = teamSize(tournament.type);
  const byKey = useMemo(() => indexMatches(matches), [matches]);
  const match = byKey.get(`${round}:${position}`);
  const savedSides = useMemo(
    () => matchSides(byKey, entrants, round, position),
    [byKey, entrants, round, position]
  );
  const locked = isLocked(byKey, round, position, tournament.size);
  const isOpening = round === 1;

  const [side1, setSide1] = useState<string[]>(() => pad(savedSides[0], team));
  const [side2, setSide2] = useState<string[]>(() => pad(savedSides[1], team));
  const [battleId, setBattleId] = useState<string | null>(match?.battleId ?? null);
  const [winnerSide, setWinnerSide] = useState<Side | null>(match?.winnerSide ?? null);

  const { mutate: saveMatch, isPending } = useSaveTournamentMatch();

  const chosen1 = side1.filter(Boolean);
  const chosen2 = side2.filter(Boolean);
  const sidesKnown = chosen1.length === team && chosen2.length === team;
  const sidesChanged = !sameEmcees(chosen1, savedSides[0]) || !sameEmcees(chosen2, savedSides[1]);

  // Changing who is in the match drops its battle and winner, which belonged to the old sides.
  useEffect(() => {
    if (sidesChanged) {
      setBattleId(null);
      setWinnerSide(null);
    }
  }, [sidesChanged]);

  const battleQuery = useTournamentBattleOptionsQuery(
    [...chosen1, ...chosen2],
    tournament.type,
    match?.battleId ?? null,
    { enabled: sidesKnown }
  );
  const battleOptions = useMemo(() => {
    const options = battleQuery.data ?? [];
    const bound = match?.battleId ? bracket.battles.get(match.battleId) : undefined;
    if (bound && !options.some((option) => option.id === bound.id)) {
      return [bound, ...options];
    }
    return options;
  }, [battleQuery.data, bracket.battles, match?.battleId]);

  const resultSide = useMemo(() => {
    const battle = battleOptions.find((option) => option.id === battleId);
    return battle ? battleResultSide(battle.winnerIds, [chosen1, chosen2]) : null;
  }, [battleOptions, battleId, chosen1, chosen2]);

  const unknownIds = [...chosen1, ...chosen2].filter((id) => !aliases.has(id));
  const { data: picked } = useEmceesByIdsQuery(unknownIds, { enabled: unknownIds.length > 0 });
  const aliasOf = (id: string) =>
    aliases.get(id) ?? picked?.find((emcee) => emcee.id === id)?.alias ?? '…';
  const nameOf = (ids: string[], fallback: string) =>
    ids.length ? ids.map(aliasOf).join(' & ') : fallback;

  const onBattleChange = (value: string | null) => {
    setBattleId(value);
    const battle = battleOptions.find((option) => option.id === value);
    const side = battle ? battleResultSide(battle.winnerIds, [chosen1, chosen2]) : null;
    if (side) setWinnerSide(side);
  };

  const onSave = () =>
    saveMatch(
      {
        tournamentId: tournament.id,
        round,
        position,
        side1: chosen1,
        side2: chosen2,
        battleId,
        winnerSide,
      },
      {
        onSuccess: () => {
          showSuccessToast('Match saved');
          onClose();
        },
        onError: (error) => handleApiError(error),
      }
    );

  const sidePicker = (label: string, ids: string[], setIds: (ids: string[]) => void) => (
    <Input.Wrapper label={label}>
      <Stack gap={6}>
        {ids.map((id, index) => (
          <EmceeSingleSelect
            key={index}
            name={`${label}-${index}`}
            label={team > 1 ? `Emcee ${index + 1}` : 'Emcee'}
            placeholder="Not announced yet"
            required={false}
            error={undefined}
            disabled={locked || isPending}
            value={id}
            onBlur={() => undefined}
            onChange={(value) => setIds(ids.map((old, i) => (i === index ? (value ?? '') : old)))}
          />
        ))}
      </Stack>
    </Input.Wrapper>
  );

  const winnerLabel = (side: Side) =>
    nameOf(side === 1 ? chosen1 : chosen2, SIDE_LABELS[side]) +
    (resultSide === side ? ' (battle result)' : '');

  return (
    <Modal opened onClose={onClose} size="lg" title={matchTitle(round, position, tournament.size)}>
      <Stack>
        {locked && (
          <Alert color="yellow" title="Locked">
            The next round already has a battle or winner that depends on this match. Clear that
            match first to change this one.
          </Alert>
        )}

        {isOpening ? (
          <Group grow align="flex-start">
            {sidePicker(SIDE_LABELS[1], side1, setSide1)}
            {sidePicker(SIDE_LABELS[2], side2, setSide2)}
          </Group>
        ) : (
          <Group grow>
            <Input.Wrapper label={SIDE_LABELS[1]}>
              <Text>{nameOf(savedSides[0], '? (winner of the earlier match)')}</Text>
            </Input.Wrapper>
            <Input.Wrapper label={SIDE_LABELS[2]}>
              <Text>{nameOf(savedSides[1], '? (winner of the earlier match)')}</Text>
            </Input.Wrapper>
          </Group>
        )}

        <Select
          label="Battle"
          description={
            sidesKnown
              ? 'Battles of this format with exactly these emcees, not already in a bracket'
              : 'Both sides must be known first'
          }
          placeholder={
            sidesKnown && !battleQuery.isFetching && battleOptions.length === 0
              ? 'No matching battle yet'
              : 'Pick the battle'
          }
          searchable
          clearable
          disabled={locked || isPending || !sidesKnown}
          data={battleOptions.map((option) => ({ value: option.id, label: option.name }))}
          value={battleId}
          onChange={onBattleChange}
          rightSection={battleQuery.isFetching ? <Text size="xs">…</Text> : undefined}
        />

        <Input.Wrapper
          label="Winner"
          description={
            resultSide
              ? "Set from the battle's result"
              : 'Can be set before the battle video is out'
          }
        >
          <SegmentedControl
            fullWidth
            mt={4}
            disabled={locked || isPending || !sidesKnown}
            value={String(winnerSide ?? 0)}
            onChange={(value) => setWinnerSide(value === '0' ? null : (Number(value) as Side))}
            data={[
              { value: '0', label: 'No winner yet', disabled: Boolean(resultSide) },
              { value: '1', label: winnerLabel(1), disabled: resultSide === 2 },
              { value: '2', label: winnerLabel(2), disabled: resultSide === 1 },
            ]}
          />
        </Input.Wrapper>

        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            {locked ? 'Close' : 'Cancel'}
          </Button>
          {!locked && (
            <Button loading={isPending} onClick={onSave}>
              Save match
            </Button>
          )}
        </Group>
      </Stack>
    </Modal>
  );
}
