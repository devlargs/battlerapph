import type { YearBattle } from '@battlerapph/data'
import { describe, expect, it } from 'vitest'
import { groupByEvent } from './battle-years'

const battle = (id: string, eventId: string): YearBattle => ({
  _id: id,
  name: id,
  youtubeViews: 1,
  eventId,
  eventName: `Event ${eventId}`,
  eventDate: '2019-08-10T00:00:00Z',
})

describe('groupByEvent', () => {
  it('keeps the order of events and battles and loses none', () => {
    const events = groupByEvent([battle('a', '2'), battle('b', '2'), battle('c', '1')])
    expect(events.map((event) => [event.name, event.battles.map(({ _id }) => _id)])).toEqual([
      ['Event 2', ['a', 'b']],
      ['Event 1', ['c']],
    ])
  })
})
