import type { RhymeTextSegment } from '@battlerapph/data'
import { describe, expect, it } from 'vitest'

import { rhymeMarkDelays, spokenLineAt } from './rhyme-marker'

const segments: RhymeTextSegment[] = [
  { type: 'rhyme', text: 'aaaaa', color: 'red' },
  { type: 'plain', text: 'bbbbb' },
  { type: 'rhyme', text: 'ccccc', color: 'blue' },
  { type: 'rhyme', text: 'ddddd', color: 'red' },
]
const text = segments.map((segment) => segment.text).join('')

const delaysAt = (currentTime: number, { next = 12, isPlaying = true } = {}) =>
  rhymeMarkDelays(
    segments,
    spokenLineAt({
      lines: [{ timestamp: 10, text }, { timestamp: next, text: 'next' }],
      index: 0,
      currentTime,
      isPlaying,
    }),
  )

describe('rhyme marker timing', () => {
  it('marks the rhymes in the order they are said', () => {
    expect(delaysAt(10)).toEqual([0, null, null, null])
    expect(delaysAt(11.1)).toEqual([0, null, 0, null])
    expect(delaysAt(11.9)).toEqual([0, null, 0, 0])
  })

  it('waits for a rhyme due before the next position report', () => {
    expect(delaysAt(10.8)).toEqual([0, null, 200, null])
  })

  it('looks no further ahead while paused', () => {
    expect(delaysAt(10.8, { isPlaying: false })).toEqual([0, null, null, null])
  })

  it('does not stretch a line over a long pause', () => {
    expect(delaysAt(11.9, { next: 40 })).toEqual([0, null, 0, 0])
  })

  it('fits a fast line before the next one', () => {
    expect(delaysAt(10.9, { next: 11 })).toEqual([0, null, 0, 0])
  })

  it('marks nothing before the line starts', () => {
    expect(delaysAt(9)).toEqual([null, null, null, null])
  })

  it('times the last line by its length', () => {
    const lastLine = spokenLineAt({
      lines: [{ timestamp: 10, text }],
      index: 0,
      currentTime: 10,
      isPlaying: true,
    })
    expect(lastLine.duration).toBe(2)
  })
})
