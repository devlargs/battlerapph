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
  note?: string | null
  image?: string | null
  imageSource?: string | null
  league?: EventDetailLeague | null
  location?: EventDetailLocation | null
}

export type EventNeighbour = {
  _id: string
  name: string
  slug?: string | null
  date: string
}

export type EventNeighbours = {
  previous: EventNeighbour | null
  next: EventNeighbour | null
}
