import { useMemo, useState } from 'react';
import { battleTypeLabel } from '@battlerapph/utils';
import { FaTrophy } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import {
  Anchor,
  Badge,
  Box,
  Group,
  Image,
  Loader,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { useTournamentBracketQuery, type TournamentBracket } from '@/api/tournaments';
import { MatchModal } from './components/MatchModal';
import {
  champion,
  disagreesWithBattle,
  indexMatches,
  isLocked,
  matchSides,
  roundCount,
  roundName,
  type BracketMatch,
} from './lib/bracket';

const MATCH_HEIGHT = 96;
const MATCH_GAP = 16;

interface MatchCardProps {
  bracket: TournamentBracket;
  match: BracketMatch;
  onOpen: () => void;
}

function MatchCard({ bracket, match, onOpen }: MatchCardProps) {
  const byKey = useMemo(() => indexMatches(bracket.matches), [bracket.matches]);
  const sides = matchSides(byKey, bracket.entrants, match.round, match.position);
  const battle = match.battleId ? bracket.battles.get(match.battleId) : undefined;
  const mismatch = disagreesWithBattle(match.winnerSide, battle?.winnerIds, sides);
  const locked = isLocked(byKey, match.round, match.position, bracket.tournament.size);

  const sideRow = (side: 1 | 2) => {
    const ids = sides[side - 1];
    const won = match.winnerSide === side;
    return (
      <Group gap={6} wrap="nowrap" justify="space-between">
        <Text
          size="sm"
          fw={won ? 700 : 400}
          c={ids.length ? (match.winnerSide && !won ? 'dimmed' : undefined) : 'dimmed'}
          truncate
        >
          {ids.length ? ids.map((id) => bracket.aliases.get(id) ?? id).join(' & ') : '?'}
        </Text>
        {won && <FaTrophy color="var(--mantine-color-yellow-6)" size={12} />}
      </Group>
    );
  };

  return (
    <UnstyledButton onClick={onOpen} aria-label={`Match ${match.position}`}>
      <Paper withBorder p={8} w={220} h={MATCH_HEIGHT} radius="sm">
        <Stack gap={2}>
          {sideRow(1)}
          <Text size="xs" c="dimmed">
            vs
          </Text>
          {sideRow(2)}
          <Group gap={4} wrap="nowrap">
            {battle ? (
              <Text size="xs" c="blue" truncate>
                {battle.name}
              </Text>
            ) : (
              <Text size="xs" c="dimmed">
                No battle bound
              </Text>
            )}
            {mismatch && (
              <Badge
                size="xs"
                color="red"
                title="The match winner disagrees with the battle result"
              >
                Result differs
              </Badge>
            )}
            {locked && (
              <Badge size="xs" color="gray" variant="light">
                Locked
              </Badge>
            )}
          </Group>
        </Stack>
      </Paper>
    </UnstyledButton>
  );
}

export function TournamentBracketPage() {
  const { tournamentId = '' } = useParams();
  const { data: bracket, isLoading } = useTournamentBracketQuery(tournamentId);
  const [open, setOpen] = useState<{ round: number; position: number } | null>(null);

  if (isLoading) return <Loader mt="md" size="sm" />;
  if (!bracket) {
    return (
      <Stack mt="md">
        <Text>Tournament not found.</Text>
        <Anchor component={Link} to="/admin/tournaments">
          Back to tournaments
        </Anchor>
      </Stack>
    );
  }

  const { tournament } = bracket;
  const rounds = roundCount(tournament.size);
  const byKey = indexMatches(bracket.matches);
  const winners = champion(byKey, bracket.entrants, tournament.size);
  const columnHeight = (tournament.size / 2) * (MATCH_HEIGHT + MATCH_GAP);

  return (
    <Stack mt="md" gap="md">
      <Group justify="space-between" align="flex-start">
        <Stack gap={4}>
          <Anchor component={Link} to="/admin/tournaments" size="sm">
            ← Tournaments
          </Anchor>
          <Title order={2}>{tournament.name}</Title>
          <Text size="sm" c="dimmed">
            {tournament.league?.name ?? 'No league'} · {battleTypeLabel(tournament.type)} ·{' '}
            {tournament.size} entrants
          </Text>
          <Group gap={6}>
            <FaTrophy color="var(--mantine-color-yellow-6)" />
            <Text fw={700}>
              Champion:{' '}
              {winners ? winners.map((id) => bracket.aliases.get(id) ?? id).join(' & ') : '—'}
            </Text>
          </Group>
        </Stack>
        {tournament.image && <Image src={tournament.image} h={120} w="auto" radius="sm" />}
      </Group>

      <ScrollArea type="auto">
        <Group align="flex-start" gap="xl" wrap="nowrap" pb="md">
          {Array.from({ length: rounds }, (_, index) => index + 1).map((round) => {
            const roundMatches = bracket.matches
              .filter((match) => match.round === round)
              .sort((a, b) => a.position - b.position);
            return (
              <Stack key={round} gap="xs" align="center">
                <Text fw={700} size="sm" tt="uppercase" c="yellow.7">
                  {roundName(round, tournament.size)}
                </Text>
                <Box
                  h={columnHeight}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-around',
                  }}
                >
                  {roundMatches.map((match) => (
                    <MatchCard
                      key={match.position}
                      bracket={bracket}
                      match={match}
                      onOpen={() => setOpen({ round: match.round, position: match.position })}
                    />
                  ))}
                </Box>
              </Stack>
            );
          })}
        </Group>
      </ScrollArea>

      {open && (
        <MatchModal
          key={`${open.round}:${open.position}`}
          bracket={bracket}
          round={open.round}
          position={open.position}
          onClose={() => setOpen(null)}
        />
      )}
    </Stack>
  );
}
