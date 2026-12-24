import {
  champion,
  hideBracketResults,
  indexMatches,
  matchSides,
  type BracketMatch,
} from '@battlerapph/utils'
import type { TournamentDetail, TournamentEmcee, TournamentHit } from '@battlerapph/data'

const monthYear = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' })
}

export function formatTournamentDates(start: string | null, end: string | null): string {
  const from = start ? monthYear(start) : null
  const to = end ? monthYear(end) : null
  if (!from) return 'Dates TBA'
  if (!to || to === from) return from
  return `${from} – ${to}`
}

export type BracketMatchView = {
  round: number
  position: number
  sides: [TournamentEmcee[], TournamentEmcee[]]
  winnerSide: 1 | 2 | null
  battle: { _id: string; name: string; slug: string | null } | null
}

export type BracketView = {
  matches: Map<string, BracketMatchView>
  champion: TournamentEmcee[] | null
}

export function buildBracketView(tournament: TournamentDetail, hidden: boolean): BracketView {
  const source: BracketMatch[] = hidden
    ? hideBracketResults(tournament.matches)
    : tournament.matches
  const index = indexMatches(source)
  const emcees = new Map(tournament.emcees.map((emcee) => [emcee._id, emcee]))
  const battles = new Map(tournament.battles.map((battle) => [battle._id, battle]))
  const toEmcees = (ids: string[]) =>
    ids.map((id) => emcees.get(id) ?? { _id: id, alias: '?', slug: null, image: null })

  const matches = new Map<string, BracketMatchView>()
  for (const match of source) {
    const [top, bottom] = matchSides(index, tournament.entrants, match.round, match.position)
    matches.set(`${match.round}:${match.position}`, {
      round: match.round,
      position: match.position,
      sides: [toEmcees(top), toEmcees(bottom)],
      winnerSide: match.winnerSide,
      battle:
        match.battleId && (!hidden || match.round === 1)
          ? (battles.get(match.battleId) ?? null)
          : null,
    })
  }

  const winners = champion(index, tournament.entrants, tournament.size)
  return { matches, champion: winners ? toEmcees(winners) : null }
}

export function championText(
  tournament: Pick<TournamentHit, 'champion'>,
  hidden: boolean,
): string {
  if (!tournament.champion) return '—'
  if (hidden) return 'Hidden'
  return tournament.champion.map((emcee) => emcee.alias).join(' & ')
}
