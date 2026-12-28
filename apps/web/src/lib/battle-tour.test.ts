import { describe, expect, it } from 'vitest'
import { battleTourSteps, placeTourCard, spotlightBox, tourScrollDelta } from './battle-tour'

const desktop = { width: 1440, height: 900 }
const phone = { width: 375, height: 667 }
const card = { width: 340, height: 220 }

describe('battleTourSteps', () => {
  it('goes from watch mode to the reviews', () => {
    expect(battleTourSteps(true).map((step) => step.part)).toEqual([
      'watch-mode',
      'tale-of-the-tape',
      'decision',
      'reviews',
    ])
  })

  it('does not ask for a vote on a battle without a community vote', () => {
    expect(battleTourSteps(true)[2].text).toMatch(/^Vote/)
    expect(battleTourSteps(false)[2].text).not.toMatch(/^Vote/)
  })
})

describe('placeTourCard', () => {
  it('sits below a part with room under it', () => {
    expect(placeTourCard({ top: 300, left: 240, width: 140, height: 50 }, card, desktop)).toEqual({ top: 362, left: 240 })
  })

  it('sits to the right of a tall part', () => {
    expect(placeTourCard({ top: 72, left: 240, width: 600, height: 700 }, card, desktop)).toEqual({ top: 72, left: 852 })
  })

  it('sits above a part at the bottom of a narrow screen', () => {
    expect(placeTourCard({ top: 400, left: 8, width: 359, height: 200 }, card, phone)).toEqual({ top: 168, left: 16 })
  })

  it('sits to the left when only that side has room', () => {
    expect(placeTourCard({ top: 72, left: 800, width: 600, height: 800 }, card, desktop)).toEqual({ top: 72, left: 448 })
  })

  it('stays on screen over a part that fills it', () => {
    expect(placeTourCard({ top: 72, left: 8, width: 359, height: 900 }, card, phone)).toEqual({ top: 431, left: 17.5 })
  })
})

describe('tourScrollDelta', () => {
  it('leaves the page alone when the part and the card both fit', () => {
    expect(tourScrollDelta({ top: 300, left: 0, width: 140, height: 44 }, card, desktop)).toBe(0)
  })

  it('brings the top of a part under the header', () => {
    expect(tourScrollDelta({ top: 1200, left: 0, width: 600, height: 400 }, card, desktop)).toBe(1120)
    expect(tourScrollDelta({ top: -500, left: 0, width: 600, height: 400 }, card, desktop)).toBe(-580)
  })
})

describe('spotlightBox', () => {
  it('stays next to the screen while its part is far away', () => {
    expect(spotlightBox({ top: 9000, left: 0, width: 100, height: 100 }, phone).top).toBe(683)
    expect(spotlightBox({ top: -9000, left: 0, width: 100, height: 100 }, phone).top).toBe(-132)
  })
})
