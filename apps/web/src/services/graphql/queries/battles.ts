const BATTLE_DETAIL_FIELDS = `
  _id
  slug
  name
  type
  promo
  verse
  youtubeId
  youtubeViews
  youtubeVideoUrls
  verses {
    id
    roundNumber
    speaker
    text
    timestamp
    uid
  }
  rhymeTags {
    id
    lineId
    syllables {
      color
      start
      end
      word
    }
  }
  verseGroups {
    id
    label
    explanation
    roundNumber
    speaker
    startLineId
    endLineId
    techniques
  }
  references {
    id
    scope
    kind
    lineId
    lineUid
    verseGroupId
    start
    end
    targetLineId
    targetLineUid
    targetVerseGroupId
    targetEmceeId
    targetLeagueId
    targetBattleId
    targetBattleSlug
    linkBattleId
    targetTimestamp
    targetLineText
    linkBattleName
    targetEventId
    externalLabel
    externalUrl
  }
  emcees {
    _id
    alias
    slug
    image
    imageSource
    wins
    losses
    shortDescription
  }
  winners {
    _id
    alias
    slug
  }
  event {
    _id
    name
    slug
    date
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
  }
  judging {
    content
    votedFor
    judge {
      id
      alias
    }
  }
`

export const GET_BATTLE_BY_SLUG = `
query getBattleBySlug($slug: String!) {
  getBattleBySlug(slug: $slug) {
    ${BATTLE_DETAIL_FIELDS}
  }
}
`

export const GET_BATTLE_BY_ID = `
query getBattle($id: String!) {
  battle(_id: $id) {
    ${BATTLE_DETAIL_FIELDS}
  }
}
`

export const GET_EVENT_BATTLES = `
query getEventBattles($eventId: String!) {
  getEventBattles(eventId: $eventId) {
    _id
    name
    slug
    youtubeId
    youtubeViews
    emcees {
      _id
      alias
    }
  }
}
`

export const GET_EMCEE_BATTLES = `
query getEmceeBattles($id: String!) {
  getEmceeBattles(emceeId: $id) {
    _id
    name
    slug
    promo
    youtubeViews
    winners {
      _id
      alias
      slug
    }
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
      slug
      date
      league {
        _id
        name
        slug
      }
    }
  }
}
`
