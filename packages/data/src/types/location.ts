export type LocationSummary = {
  _id: string
  name: string
  slug?: string | null
  province?: string | null
  region?: string | null
  address?: string | null
  imageSource?: string | null
  cardImage?: string | null
}

export type LocationListItem = LocationSummary & {
  eventCount: number
  firstEventYear: number | null
  lastEventYear: number | null
}

export type TopLocation = LocationSummary & {
  eventCount: number
}

export type LocationDetail = LocationSummary & {
  googleEmbedUrl?: string | null
  googleMapsUrl?: string | null
}

export type LocationPerformer = {
  _id: string
  alias: string
  slug?: string | null
}

export type LocationStats = {
  battleCount: number
  topEmcees: (LocationPerformer & { battleCount: number })[]
}

export type LocationLineups = Record<string, LocationPerformer[]>

export type LocationEvent = {
  _id: string
  name: string
  slug?: string | null
  date?: string | null
  imageSource?: string | null
  league?: { _id: string; name: string; slug?: string | null } | null
}
