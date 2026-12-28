import type { BattleParts } from './battle'

export type EmceeHometown = {
  city?: string | null
  province: string
}

export type AccoladeTournament = {
  accolade: string
  _id: string
  slug?: string | null
}

export type EmceeDetail = {
  _id: string
  alias: string
  firstName?: string | null
  lastName?: string | null
  image?: string | null
  imageSource?: string | null
  cardImage?: string | null
  slug?: string | null
  shortDescription?: string | null
  longDescription?: string | null
  wins: number
  losses: number
  winRate: number
  accolades: string[]
  accoladeTournaments?: AccoladeTournament[]
  otherAliases?: string[] | null
  twitter?: string | null
  youtube?: string | null
  facebook?: string | null
  spotify?: string | null
  instagram?: string | null
  hometown?: EmceeHometown[] | null
  updatedAt: string
  updatedBy?: { username?: string | null } | null
}

export type EmceeEvent = {
  _id: string
  name: string
  slug?: string | null
  date: string
  imageSource?: string | null
  league?: { _id: string; name: string; slug?: string | null } | null
  venue: {
    _id: string
    name: string
    slug?: string | null
    address?: string | null
    province?: string | null
    region?: string | null
  }
}

export type EmceeBattleEmcee = {
  _id: string
  alias: string
  slug?: string | null
  image?: string | null
  imageSource?: string | null
  faceImage?: string | null
}

export type EmceeBattle = BattleParts & {
  _id: string
  name: string
  slug?: string | null
  type?: string | null
  promo: boolean
  youtubeId?: string | null
  youtubeVideoUrls?: string[] | null
  youtubeViews?: number | null
  winners?: EmceeBattleEmcee[] | null
  emcees: EmceeBattleEmcee[]
  event: {
    _id: string
    name: string
    slug?: string | null
    date: string
    league?: {
      _id: string
      name: string
      slug?: string | null
    } | null
  }
}
