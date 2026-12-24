import type { TournamentDetail } from '@battlerapph/data'
import { battleTypeLabel } from '@battlerapph/utils'

import { formatTournamentDates } from '#/lib/tournament-view'

export type FactChoice = {
  label: string
  listed: string
}

const NOT_RECORDED = 'Not recorded'

export function tournamentFactChoices(
  tournament: Pick<
    TournamentDetail,
    'name' | 'league' | 'type' | 'size' | 'yearCommenced' | 'startDate' | 'endDate' | 'isComplete' | 'image' | 'matches'
  >,
  { champion, resultsHidden }: { champion: string; resultsHidden: boolean },
): FactChoice[] {
  const total = Math.max(tournament.size - 1, 0)
  const decided = tournament.matches.filter((match) => match.winnerSide).length
  return [
    { label: 'Tournament name', listed: tournament.name || NOT_RECORDED },
    { label: 'League', listed: tournament.league?.name || NOT_RECORDED },
    { label: 'Format', listed: battleTypeLabel(tournament.type) },
    { label: 'Bracket size', listed: `${tournament.size} entrants` },
    { label: 'Commenced', listed: tournament.yearCommenced ? String(tournament.yearCommenced) : NOT_RECORDED },
    { label: 'Dates', listed: formatTournamentDates(tournament.startDate, tournament.endDate) },
    { label: 'Status', listed: tournament.isComplete ? 'Complete' : 'Ongoing' },
    { label: 'Champion', listed: resultsHidden ? 'Hidden' : champion },
    { label: 'Picture', listed: tournament.image ? 'Shown' : 'No picture' },
    {
      label: 'Bracket',
      listed: resultsHidden ? 'Results hidden' : `${decided} of ${total} matches decided`,
    },
  ]
}
