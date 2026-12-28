import type { LyricLine, McFilter, SpeakerMeta } from '@battlerapph/data'
import { describe, expect, it } from 'vitest'

import { findLineAfterBreak } from './verse-break'

const line = (id: number, timestamp: number, speaker: string, text = 'bar') =>
  ({ id, timestamp, speaker, text, roundNumber: 1 }) as unknown as LyricLine

const speakerMetaMap = new Map([
  ['A', { mcIndex: 0 }],
  ['B', { mcIndex: 1 }],
]) as unknown as Map<string, SpeakerMeta>

const lines = [
  line(1, 61, 'A'),
  line(2, 109, 'B'),
  line(3, 123, 'B'),
  line(4, 140, 'A', 'Round 2'),
  line(5, 160, 'A'),
]

const find = (activeIndex: number | null, currentTime: number, mcFilter: McFilter = 'all') =>
  findLineAfterBreak({ lines, activeIndex, currentTime, mcFilter, speakerMetaMap })

describe('findLineAfterBreak', () => {
  it('finds the next line only between the line said and the next one', () => {
    expect(find(0, 68.9)).toBeNull()
    expect(find(0, 69)).toBe(1)
    expect(find(0, 106)).toBe(1)
    expect(find(0, 106.1)).toBeNull()
  })

  it('ignores gaps under 15 seconds', () => {
    expect(find(1, 118)).toBeNull()
  })

  it('passes over a round marker', () => {
    expect(find(2, 135)).toBe(4)
  })

  it('goes to the chosen emcee', () => {
    expect(find(0, 75, 0)).toBe(4)
  })

  it('finds nothing before the first line or after the last', () => {
    expect(find(null, 10)).toBeNull()
    expect(find(4, 200)).toBeNull()
  })
})
