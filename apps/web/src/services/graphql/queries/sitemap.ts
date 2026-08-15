export const GET_SITEMAP_BATTLES = `
query sitemapBattles($filters: BattleFilterInput) {
  battles(filters: $filters) {
    pageInfo {
      totalCount
      totalPages
      currentPage
    }
    edges {
      node {
        _id
        slug
        updatedAt
      }
    }
  }
}
`

export const GET_SITEMAP_EMCEES = `
query sitemapEmcees($filters: EmceeFilterInput) {
  emcees(filters: $filters) {
    pageInfo {
      totalCount
      totalPages
      currentPage
    }
    edges {
      node {
        _id
        slug
        updatedAt
      }
    }
  }
}
`

export const GET_SITEMAP_EVENTS = `
query sitemapEvents($filters: EventFilterInput) {
  events(filters: $filters) {
    pageInfo {
      totalCount
      totalPages
      currentPage
    }
    edges {
      node {
        _id
        slug
        updatedAt
      }
    }
  }
}
`

export const GET_SITEMAP_LOCATIONS = `
query sitemapLocations($filters: LocationFilterInput) {
  locations(filters: $filters) {
    pageInfo {
      totalCount
      totalPages
      currentPage
    }
    edges {
      node {
        _id
        slug
      }
    }
  }
}
`
