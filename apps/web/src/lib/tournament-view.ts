import {
  champion,
  hideBracketResults,
  indexMatches,
  matchSides,
  roundCount,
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

export function isChampionSide(
  view: Pick<BracketView, 'champion'>,
  side: TournamentEmcee[],
): boolean {
  const champions = view.champion
  if (!champions?.length || side.length !== champions.length) return false
  return champions.every((champion) => side.some((emcee) => emcee._id === champion._id))
}

const aliases = (emcees: TournamentEmcee[]) => emcees.map((emcee) => emcee.alias).join(' & ')

function losingSide(match: BracketMatchView | undefined): TournamentEmcee[] {
  return match?.winnerSide ? match.sides[match.winnerSide === 1 ? 1 : 0] : []
}

export function tournamentSummary(
  tournament: Pick<TournamentDetail, 'name' | 'size'>,
  view: BracketView,
): string | null {
  if (!view.champion?.length) return null
  const rounds = roundCount(tournament.size)
  const runnerUp = losingSide(view.matches.get(`${rounds}:1`))
  const semifinalists = [1, 2]
    .map((position) => losingSide(view.matches.get(`${rounds - 1}:${position}`)))
    .filter((side) => side.length > 0)
    .map(aliases)
  const final = runnerUp.length ? `, beating ${aliases(runnerUp)} in the final` : ''
  const semis = semifinalists.length ? ` Semifinalists: ${semifinalists.join(', ')}.` : ''
  return `${aliases(view.champion)} won ${tournament.name}${final}.${semis}`
}

export function matchBattleName(name: string): string {
  return name.replace(/\s+-\s+[^-]*\btournament$/i, '')
}

export function bracketBattles(view: BracketView): NonNullable<BracketMatchView['battle']>[] {
  return [...view.matches.values()]
    .sort((a, b) => a.round - b.round || a.position - b.position)
    .flatMap((match) => (match.battle ? [match.battle] : []))
}

export function championText(
  tournament: Pick<TournamentHit, 'champion'>,
  hidden: boolean,
): string {
  if (!tournament.champion) return '—'
  if (hidden) return 'Hidden'
  return tournament.champion.map((emcee) => emcee.alias).join(' & ')
}
