const HOME_BATTLE_FIELDS = `
  _id
  name
  slug
  youtubeId
  youtubeViews
  emcees {
    _id
    alias
    slug
    image
    imageSource
  }
  event {
    _id
    name
    league {
      _id
      name
    }
  }
`

export const GET_FEATURED_BATTLE_OF_MONTH = `
query featuredBattleOfMonth($monthYear: String) {
  featuredBattleOfMonth(monthYear: $monthYear) {
    _id
    monthYear
    battle {
      ${HOME_BATTLE_FIELDS}
    }
  }
}
`

export const GET_RECENT_BATTLES_WITH_VERSES = `
query recentBattlesWithVerses($input: RecentBattlesWithVersesInput) {
  recentBattlesWithVerses(input: $input) {
    ${HOME_BATTLE_FIELDS}
  }
}
`
