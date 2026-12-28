import { describe, expect, it } from 'vitest'
import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  emceesOrder,
  EVENTS_SEARCH_DEFAULTS,
  parsePage,
  TOURNAMENTS_SEARCH_DEFAULTS,
  validateTournamentsSearch,
  validateBattlesSearch,
  validateEmceesSearch,
  validateEventsSearch,
  validateLocationsSearch,
} from './list-search-params'

const lists = [
  { name: 'battles', validate: validateBattlesSearch, defaults: BATTLES_SEARCH_DEFAULTS },
  { name: 'emcees', validate: validateEmceesSearch, defaults: EMCEES_SEARCH_DEFAULTS },
  { name: 'events', validate: validateEventsSearch, defaults: EVENTS_SEARCH_DEFAULTS },
]

describe.each(lists)('$name search', ({ validate, defaults }) => {
  it('equals the defaults when the address has no query', () => {
    expect(validate({})).toEqual(defaults)
  })

  it('equals the defaults when the address spells them out', () => {
    const spelledOut = Object.fromEntries(
      Object.entries(defaults).map(([key, value]) => [key, String(value)]),
    )
    expect(validate(spelledOut)).toEqual(defaults)
  })

  it('falls back to the default sort for an unknown sort', () => {
    expect(validate({ sort: 'nonsense' }).sort).toBe(defaults.sort)
  })

  it('keeps the page and text query', () => {
    expect(validate({ page: '3', q: 'loonie' })).toMatchObject({ page: 3, q: 'loonie' })
  })
})

describe('parsePage', () => {
  it.each([
    [undefined, 1],
    ['', 1],
    ['0', 1],
    [-2, 1],
    ['abc', 1],
    [2.7, 2],
    ['4', 4],
    [5, 5],
  ])('reads %j as page %i', (raw, page) => {
    expect(parsePage(raw)).toBe(page)
  })
})

describe('sort options', () => {
  it('reads each list’s other sorts', () => {
    expect(validateBattlesSearch({ sort: 'recent' }).sort).toBe('recent')
    expect(validateEmceesSearch({ sort: 'alias_desc' }).sort).toBe('alias_desc')
    expect(validateEmceesSearch({ sort: 'alias_asc' }).sort).toBe('alias_asc')
    expect(validateEventsSearch({ sort: 'name_asc' }).sort).toBe('name_asc')
    expect(validateEventsSearch({ sort: 'views_desc' }).sort).toBe('views_desc')
    expect(validateEventsSearch({ league: 'lg_1' }).league).toBe('lg_1')
  })
})

describe('venues search', () => {
  it('reads words and numbers as text', () => {
    expect(validateLocationsSearch({})).toEqual({ q: '' })
    expect(validateLocationsSearch({ q: 'cebu bar' })).toEqual({ q: 'cebu bar' })
    expect(validateLocationsSearch({ q: 21 })).toEqual({ q: '21' })
  })
})

describe('tournaments search', () => {
  it('equals the defaults when the address has no query', () => {
    expect(validateTournamentsSearch({})).toEqual(TOURNAMENTS_SEARCH_DEFAULTS)
  })

  it('reads the league and a four-digit year', () => {
    expect(validateTournamentsSearch({ league: 'leg_1', year: 2026 })).toEqual({
      league: 'leg_1',
      year: '2026',
    })
    expect(validateTournamentsSearch({ year: '2013' }).year).toBe('2013')
  })

  it('drops a year that is not four digits', () => {
    expect(validateTournamentsSearch({ year: 'abc' }).year).toBe('')
    expect(validateTournamentsSearch({ year: 20261 }).year).toBe('')
  })
})

describe('battles year', () => {
  it('reads a four-digit year and drops every other setting', () => {
    expect(validateBattlesSearch({ year: 2019, page: 3, q: 'loonie', sort: 'recent' })).toEqual({
      ...BATTLES_SEARCH_DEFAULTS,
      year: 2019,
    })
    expect(validateBattlesSearch({ year: '2019' }).year).toBe(2019)
  })

  it('ignores anything that is not a year', () => {
    for (const year of ['', 'abc', 20, 20190, '0000', null]) {
      expect(validateBattlesSearch({ year, page: 3 })).toEqual({ ...BATTLES_SEARCH_DEFAULTS, page: 3 })
    }
  })
})

describe('events year', () => {
  it('keeps only the league and the page of a year address', () => {
    expect(
      validateEventsSearch({ year: 2019, page: 2, q: 'ahon', sort: 'name_asc', league: 'lg_1' }),
    ).toEqual({ ...EVENTS_SEARCH_DEFAULTS, year: 2019, league: 'lg_1', page: 2 })
  })

  it('ignores anything that is not a year', () => {
    expect(validateEventsSearch({ year: 'abc', q: 'ahon' })).toEqual({ ...EVENTS_SEARCH_DEFAULTS, q: 'ahon' })
  })
})

describe('emcee letters', () => {
  it('gives each letter one address, keeping only the page', () => {
    expect(validateEmceesSearch({ letter: 'S', q: 'loonie', sort: 'views_desc', page: 2 })).toEqual({
      ...EMCEES_SEARCH_DEFAULTS,
      letter: 's',
      page: 2,
    })
    expect(validateEmceesSearch({ letter: 'other' }).letter).toBe('other')
  })

  it('opens the whole list on the most viewed and keeps letter pages in alias order', () => {
    expect(emceesOrder(validateEmceesSearch({}))).toBe('views_desc')
    expect(emceesOrder(validateEmceesSearch({ sort: 'alias_desc' }))).toBe('alias_desc')
    expect(emceesOrder(validateEmceesSearch({ letter: 'a' }))).toBe('alias_asc')
  })

  it('ignores anything that is not a letter', () => {
    expect(validateEmceesSearch({ letter: 'ab', q: 'loonie' })).toEqual({ ...EMCEES_SEARCH_DEFAULTS, q: 'loonie' })
  })
})

describe('league filter', () => {
  it('is read with the other settings of the battles and emcees lists', () => {
    expect(validateBattlesSearch({ league: 'lg_1', sort: 'recent', page: 2 })).toEqual({
      ...BATTLES_SEARCH_DEFAULTS,
      league: 'lg_1',
      sort: 'recent',
      page: 2,
    })
    expect(validateEmceesSearch({ league: 'lg_1', q: 'loonie' })).toEqual({
      ...EMCEES_SEARCH_DEFAULTS,
      league: 'lg_1',
      q: 'loonie',
    })
  })

  it('is dropped on year and letter pages', () => {
    expect(validateBattlesSearch({ year: 2019, league: 'lg_1' }).league).toBe('')
    expect(validateEmceesSearch({ letter: 'a', league: 'lg_1' }).league).toBe('')
  })
})
