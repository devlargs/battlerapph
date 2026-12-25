export type HomeBattleEmcee = {
  _id: string
  alias: string
  slug?: string | null
  image?: string | null
  imageSource?: string | null
}

export type HomeBattle = {
  _id: string
  name: string
  slug?: string | null
  youtubeId?: string | null
  youtubeViews?: number | null
  emcees: HomeBattleEmcee[]
  event: {
    _id: string
    name: string
    slug?: string | null
    league?: { _id: string; name: string; slug?: string | null } | null
  }
}

export type FeaturedBattleOfMonth = {
  _id: string
  monthYear: string
  battle: HomeBattle
}
