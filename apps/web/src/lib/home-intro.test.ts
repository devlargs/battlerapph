import { describe, expect, it } from 'vitest'
import { homeIntro } from './home-intro'

const stats = { battles: 1366, emcees: 440, events: 189, leagues: 1, locations: 61, lines: 536415 }

describe('homeIntro', () => {
  it('names the site, FlipTop and the counts', () => {
    const intro = homeIntro(stats)
    expect(intro).toContain('Battle Rap PH (Battle Rap Philippines, or BattleRapPH)')
    expect(intro).toContain('rap battles from FlipTop, Motus and other leagues')
    expect(intro).toContain('FlipTop')
    expect(intro).toContain('1,366 battles and 440 emcees, with about 530,000 lines transcribed.')
  })

  it('leaves the line count out when it is unknown', () => {
    expect(homeIntro({ ...stats, lines: 0 })).toContain('440 emcees. Search')
  })

  it('has no numbers when the counts are missing', () => {
    expect(homeIntro(undefined)).not.toMatch(/\d/)
  })
})
