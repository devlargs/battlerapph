import { describe, expect, it } from 'vitest'
import { versePath } from '../index'
import type { LineHit } from '../types/search'

const hit: LineHit = {
  _id: 'b1:4',
  battleId: 'b1',
  battleName: 'A vs B',
  battleSlug: 'a-vs-b',
  speaker: 'A',
  text: 'a bar',
  timestamp: 754.6,
  lineId: 4,
}

describe('versePath', () => {
  it('opens watch mode at the line time', () => {
    expect(versePath(hit)).toBe('/battles/a-vs-b/watch?t=754.6')
  })

  it('falls back to the battle id without a slug', () => {
    expect(versePath({ ...hit, battleSlug: null })).toBe('/battles/b1/watch?t=754.6')
  })
})
