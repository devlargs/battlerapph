import type { BracketEntrant, BracketMatch } from '@battlerapph/utils'
import type { LocationSummary } from './location'

export type TournamentType = 'ONE_VS_ONE' | 'TWO_VS_TWO'

export type TournamentEmcee = {
  _id: string
  alias: string
  slug: string | null
  image: string | null
  faceImage?: string | null
}

export type TournamentBattle = {
  _id: string
  name: string
  slug: string | null
}

export type TournamentNeighbour = {
  _id: string
  name: string
  slug: string | null
}

export type TournamentLeague = {
  _id: string
  name: string
  slug: string | null
}

export type TournamentHit = {
  _id: string
  name: string
  slug: string | null
  image: string | null
  type: TournamentType
  size: number
  isComplete: boolean
  leagueId: string | null
  leagueName: string | null
  leagueSlug?: string | null
  yearCommenced: number | null
  startDate: string | null
  endDate: string | null
  champion: TournamentEmcee[] | null
  runnerUp?: TournamentEmcee[] | null
}

export type TournamentsResult = {
  hits: TournamentHit[]
  leagues: TournamentLeague[]
  years: number[]
}

export type TournamentDetail = {
  _id: string
  name: string
  slug: string | null
  image: string | null
  type: TournamentType
  size: number
  isComplete: boolean
  league: TournamentLeague | null
  yearCommenced: number | null
  startDate: string | null
  endDate: string | null
  updatedAt: string | null
  matches: BracketMatch[]
  entrants: BracketEntrant[]
  emcees: TournamentEmcee[]
  battles: TournamentBattle[]
  venues: LocationSummary[]
  previous: TournamentNeighbour | null
  next: TournamentNeighbour | null
}
