export const EMCEE_DETAIL_FIELDS = `
  _id
  alias
  firstName
  lastName
  image
  imageSource
  imageBlurHash
  slug
  shortDescription
  longDescription
  wins
  losses
  winRate
  accolades
  otherAliases
  twitter
  youtube
  facebook
  spotify
  instagram
  hometown {
    city
    province
  }
  updatedAt
  updatedBy {
    username
  }
`

export const GET_EMCEE_BY_SLUG = `
query getEmceeBySlug($slug: String!) {
  getEmceeBySlug(slug: $slug) {
    ${EMCEE_DETAIL_FIELDS}
  }
}
`

export const GET_EMCEE_BY_ID = `
query getEmcee($id: String!) {
  emcee(_id: $id) {
    ${EMCEE_DETAIL_FIELDS}
  }
}
`

export const GET_EMCEE_IMAGES = `
query emceeImages($filters: EmceeFilterInput) {
  emcees(filters: $filters) {
    pageInfo {
      totalPages
    }
    edges {
      node {
        _id
        imageSource
      }
    }
  }
}
`
