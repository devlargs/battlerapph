export type EventDetailLeague = {
  _id: string
  name: string
  slug?: string | null
}

export type EventDetailLocation = {
  _id: string
  name: string
  slug?: string | null
}

export type EventDetail = {
  _id: string
  name: string
  slug?: string | null
  date: string
  image?: string | null
  imageSource?: string | null
  league?: EventDetailLeague | null
  location?: EventDetailLocation | null
}
