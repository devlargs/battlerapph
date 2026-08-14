const LOCATION_FIELDS = `
  _id
  name
  slug
  province
  region
  address
  imageSource
`

export const GET_LOCATIONS = `
query getLocations($filters: LocationFilterInput) {
  locations(filters: $filters) {
    pageInfo {
      totalCount
      totalPages
      currentPage
    }
    edges {
      node {
        ${LOCATION_FIELDS}
      }
    }
  }
}
`

export const GET_LOCATION_BY_SLUG = `
query getLocationBySlug($slug: String!) {
  locationBySlug(slug: $slug) {
    ${LOCATION_FIELDS}
    googleEmbedUrl
  }
}
`

export const GET_LOCATION_BY_ID = `
query getLocation($id: String!) {
  location(_id: $id) {
    ${LOCATION_FIELDS}
    googleEmbedUrl
  }
}
`

export const GET_EVENTS_BY_LOCATION = `
query getEventByLocation($locationId: String!) {
  getEventByLocation(locationId: $locationId) {
    _id
    name
    slug
    date
    imageSource
    league {
      _id
      name
    }
  }
}
`
