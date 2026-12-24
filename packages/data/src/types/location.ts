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
}

export type LocationEvent = {
  _id: string
  name: string
  slug?: string | null
  date?: string | null
  imageSource?: string | null
  league?: { _id: string; name: string; slug?: string | null } | null
}
