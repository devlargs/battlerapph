import { describe, expect, it } from 'vitest'
import { mostViewedFirst, totalYoutubeViews } from '../queries/battles'

const battle = (name: string, youtubeViews?: number | null) => ({ name, youtubeViews })
const names = (battles: { name: string }[]) => battles.map((entry) => entry.name)

describe('mostViewedFirst', () => {
  it('lists the most viewed battle first', () => {
    const battles = [battle('A', 50_000), battle('B', 2_000_000), battle('C', 300_000)]
    expect(names(mostViewedFirst(battles))).toEqual(['B', 'C', 'A'])
    expect(names(battles)).toEqual(['A', 'B', 'C'])
  })

  it('keeps the incoming order for equal views and puts battles without views last', () => {
    const battles = [battle('A', null), battle('B', 10), battle('C'), battle('D', 10), battle('E', 0)]
    expect(names(mostViewedFirst(battles))).toEqual(['B', 'D', 'A', 'C', 'E'])
  })
})

describe('totalYoutubeViews', () => {
  it('adds up the views, counting battles without views as none', () => {
    expect(totalYoutubeViews([battle('A', 2_000_000), battle('B', null), battle('C'), battle('D', 50_000)])).toBe(2_050_000)
    expect(totalYoutubeViews([])).toBe(0)
  })
})
