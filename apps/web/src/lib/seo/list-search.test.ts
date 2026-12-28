import { describe, expect, it } from 'vitest'
import {
  emceesPath,
  eventsPath,
  eventYearPath,
  isFilteredEventsList,
  isRepeatedEmceesOrder,
  SSR_MAX_LIST_PAGE,
  battlesPath,
  battleYearPath,
  lastListPage,
  shouldNoindexList,
  shouldSsrList,
} from './list-search'

describe('shouldSsrList', () => {
  it('renders unfiltered pages up to the limit on the server', () => {
    expect(shouldSsrList({ q: '', page: 1 })).toBe(true)
    expect(shouldSsrList({ q: '', page: SSR_MAX_LIST_PAGE })).toBe(true)
  })

  it('skips server rendering beyond the limit or with a text query', () => {
    expect(shouldSsrList({ q: '', page: SSR_MAX_LIST_PAGE + 1 })).toBe(false)
    expect(shouldSsrList({ q: 'abra', page: 1 })).toBe(false)
  })
})

describe('shouldNoindexList', () => {
  it('lets server-rendered pages be indexed', () => {
    expect(shouldNoindexList({ q: '', page: 1 })).toBe(false)
    expect(shouldNoindexList({ q: '', page: SSR_MAX_LIST_PAGE })).toBe(false)
  })

  it('keeps pages beyond the server-rendered limit out of the index', () => {
    expect(shouldNoindexList({ q: '', page: SSR_MAX_LIST_PAGE + 1 })).toBe(true)
  })

  it('indexes every page that has results and none past the last', () => {
    const lastPage = lastListPage(1366, 24)
    expect(lastPage).toBe(57)
    expect(shouldNoindexList({ q: '', page: 30, lastPage })).toBe(false)
    expect(shouldNoindexList({ q: '', page: 57, lastPage })).toBe(false)
    expect(shouldNoindexList({ q: '', page: 58, lastPage })).toBe(true)
  })

  it('keeps a page indexable when the number of results is unknown', () => {
    expect(shouldNoindexList({ q: '', page: 30 })).toBe(false)
  })

  it('keeps text-query pages out of the index', () => {
    expect(shouldNoindexList({ q: 'abra', page: 1 })).toBe(true)
  })

  it('never indexes a page that is not server-rendered', () => {
    for (const q of ['', 'abra']) {
      for (let page = 1; page <= SSR_MAX_LIST_PAGE + 5; page++) {
        if (!shouldSsrList({ q, page })) {
          expect(shouldNoindexList({ q, page })).toBe(true)
        }
      }
    }
  })
})

describe('battles addresses', () => {
  it('gives the latest battles and each year their own address', () => {
    expect(battlesPath({ sort: 'highest_viewed', page: 1 })).toBe('/battles')
    expect(battlesPath({ sort: 'highest_viewed', page: 3 })).toBe('/battles?page=3')
    expect(battlesPath({ sort: 'recent', page: 1 })).toBe('/battles?sort=recent')
    expect(battlesPath({ sort: 'recent', page: 2, league: 'lg_1' })).toBe('/battles?league=lg_1&sort=recent&page=2')
    expect(battlesPath({ sort: 'recent', page: 2 })).toBe('/battles?sort=recent&page=2')
    expect(battleYearPath(2019)).toBe('/battles?year=2019')
  })
})

describe('emcees list addresses', () => {
  it('names the letter, the sort and the page', () => {
    expect(emceesPath({ sort: 'views_desc', page: 1, letter: '' })).toBe('/emcees')
    expect(emceesPath({ sort: 'views_desc', page: 3, letter: '' })).toBe('/emcees?page=3')
    expect(emceesPath({ sort: 'views_desc', page: 2, letter: 's' })).toBe('/emcees?letter=s&page=2')
    expect(emceesPath({ sort: 'views_desc', page: 2, letter: '', league: 'lg_1' })).toBe('/emcees?league=lg_1&page=2')
    expect(emceesPath({ sort: 'alias_asc', page: 1, letter: '' })).toBe('/emcees?sort=alias_asc')
  })

  it('indexes only the most viewed order', () => {
    expect(isRepeatedEmceesOrder('views_desc')).toBe(false)
    expect(isRepeatedEmceesOrder('alias_asc')).toBe(true)
    expect(isRepeatedEmceesOrder('alias_desc')).toBe(true)
  })
})

describe('events list addresses', () => {
  const list = { sort: 'date_desc' as const, page: 1, league: '', year: 0 }

  it('names the year, the league, the sort and the page', () => {
    expect(eventsPath(list)).toBe('/events')
    expect(eventsPath({ ...list, page: 3 })).toBe('/events?page=3')
    expect(eventsPath({ ...list, league: 'lg_1', sort: 'name_asc' })).toBe('/events?league=lg_1&sort=name_asc')
    expect(eventsPath({ ...list, year: 2019, page: 2 })).toBe('/events?year=2019&page=2')
    expect(eventsPath({ ...list, year: 2019, league: 'lg_1' })).toBe('/events?year=2019&league=lg_1')
    expect(eventYearPath(2019)).toBe('/events?year=2019')
  })

  it('treats a league or another sort as a filtered view', () => {
    expect(isFilteredEventsList(list)).toBe(false)
    expect(isFilteredEventsList({ ...list, league: 'lg_1' })).toBe(true)
    expect(isFilteredEventsList({ ...list, sort: 'name_asc' })).toBe(true)
  })
})
