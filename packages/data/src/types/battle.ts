export type BattleDetailEmcee = {
  _id: string
  alias: string
  slug?: string | null
  image?: string | null
  imageSource?: string | null
  faceImage?: string | null
  wins?: number
  losses?: number
  shortDescription?: string | null
}

export type BattleDetailVenue = {
  _id: string
  name: string
  slug?: string | null
  address?: string | null
  province?: string | null
  region?: string | null
}

export type BattleDetailEvent = {
  _id: string
  name: string
  slug?: string | null
  date: string
  league?: {
    _id: string
    name: string
    slug?: string | null
  } | null
  location?: {
    _id: string
    name: string
    slug?: string | null
  } | null
}

export type BattleVerseLine = {
  id: number
  roundNumber?: number | null
  speaker: string
  text: string
  timestamp: number
  uid?: string | null
}

export type BattleRhymeSyllable = {
  color: string
  start: number
  end: number
  word: string
}

export type BattleLineRhymeTag = {
  id: string
  lineId: number
  syllables: BattleRhymeSyllable[]
}

export type BattleVerseGroup = {
  id: string
  label?: string | null
  explanation?: string | null
  roundNumber: number
  speaker: string
  startLineId: number
  endLineId: number
  techniques: string[]
}

export type BattleVerseReference = {
  id: string
  scope: string
  kind: string
  lineId?: number | null
  lineUid?: string | null
  verseGroupId?: string | null
  start?: number | null
  end?: number | null
  targetLineId?: number | null
  targetLineUid?: string | null
  targetVerseGroupId?: string | null
  targetEmceeId?: string | null
  targetEmceeSlug?: string | null
  targetLeagueId?: string | null
  targetLeagueSlug?: string | null
  targetBattleId?: string | null
  targetBattleSlug?: string | null
  linkBattleId?: string | null
  targetTimestamp?: number | null
  targetLineText?: string | null
  linkBattleName?: string | null
  targetEventId?: string | null
  targetEventSlug?: string | null
  externalLabel?: string | null
  externalUrl?: string | null
}

export type BattleJudgingEntry = {
  content: string
  votedFor: string[]
  judge: {
    id: string
    alias: string
    slug?: string | null
  }
}

export type BattleDetailTeam = {
  emceeIds: string[]
  wins: number
  losses: number
}

export type BattlePart = {
  _id: string
  name: string
  slug?: string | null
  partNumber: number
  youtubeId?: string | null
  youtubeViews?: number | null
}

export type BattlePartOf = {
  _id: string
  name: string
  slug?: string | null
}

export type BattleParts = {
  partNumber?: number | null
  partOf?: BattlePartOf | null
  parts?: BattlePart[] | null
}

export type BattleDetail = BattleParts & {
  _id: string
  slug?: string | null
  name: string
  type: string
  promo: boolean
  isMainEvent?: boolean | null
  verse?: string | null
  isDraft?: boolean | null
  youtubeId?: string | null
  youtubeViews?: number | null
  youtubeVideoUrls: string[]
  youtubePublishedAt?: string | null
  youtubeDurationSeconds?: number | null
  youtubeLikes?: number | null
  youtubeStatsUpdatedAt?: string | null
  youtubeHdThumbnail?: boolean | null
  venue?: BattleDetailVenue | null
  updatedAt?: string | null
  createdAt?: string | null
  verses?: BattleVerseLine[] | null
  rhymeTags?: BattleLineRhymeTag[] | null
  verseGroups?: BattleVerseGroup[] | null
  references?: BattleVerseReference[] | null
  emcees: BattleDetailEmcee[]
  winners?: BattleDetailEmcee[] | null
  teams?: BattleDetailTeam[] | null
  event: BattleDetailEvent
  judging?: BattleJudgingEntry[] | null
}

export type EmceeOtherBattle = {
  _id: string
  name: string
  slug?: string | null
  eventName?: string | null
  eventDate?: string | null
  youtubeViews: number
}

export type EmceeOtherBattles = {
  emceeId: string
  battles: EmceeOtherBattle[]
}

export type EventBattleEmcee = Pick<BattleDetailEmcee, '_id' | 'alias' | 'slug'>

export type EventBattleSummary = {
  _id: string
  name: string
  slug?: string | null
  youtubeId?: string | null
  youtubeViews?: number | null
  type?: string | null
  isMainEvent?: boolean | null
  emcees: EventBattleEmcee[]
  winners?: EventBattleEmcee[]
}
