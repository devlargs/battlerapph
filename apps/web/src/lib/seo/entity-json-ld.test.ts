import { describe, expect, it } from 'vitest'
import { eventJsonLd } from './entity-json-ld'

const event = {
  _id: 'e1',
  name: 'Ahon 16, Day 2',
  slug: 'ahon-16-day-2',
  date: '2025-12-13T16:00:00+00:00',
}

describe('eventJsonLd', () => {
  it('gives the start date as the Philippine calendar day', () => {
    expect(eventJsonLd(event, [], null, 'https://example.com').startDate).toBe('2025-12-14')
  })

  it('leaves out a missing date', () => {
    expect(eventJsonLd({ ...event, date: '' }, [], null, 'https://example.com')).not.toHaveProperty(
      'startDate',
    )
  })
})
