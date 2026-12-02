const EVENT_DETAIL_FIELDS = `
  _id
  name
  slug
  date
  image
  imageSource
  league {
    _id
    name
    slug
  }
  location {
    _id
    name
    slug
  }
`

export const GET_EVENT_BY_SLUG = `
query getEventBySlug($slug: String!) {
  getEventBySlug(slug: $slug) {
    ${EVENT_DETAIL_FIELDS}
  }
}
`

export const GET_EVENT_BY_ID = `
query getEvent($id: String!) {
  event(_id: $id) {
    ${EVENT_DETAIL_FIELDS}
  }
}
`
