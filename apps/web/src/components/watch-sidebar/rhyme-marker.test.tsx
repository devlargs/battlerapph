// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { RhymeHighlightedText } from './RhymeHighlightedText'

afterEach(cleanup)

const syllables = [
  { word: 'pa', color: 'red', start: 0, end: 2 },
  { word: 'li', color: 'blue', start: 8, end: 10 },
]

const markedAt = (elapsed?: number) => {
  const { container } = render(
    <RhymeHighlightedText
      text="pangit uli"
      syllables={syllables}
      enabled
      spoken={elapsed === undefined ? undefined : { elapsed, duration: 1, isPlaying: false }}
    />,
  )
  return [...container.querySelectorAll('[data-marked]')].map((mark) => mark.textContent)
}

it('marks each rhyme of the spoken line once it is said', () => {
  expect(markedAt(0.5)).toEqual(['pa'])
  cleanup()
  expect(markedAt(0.9)).toEqual(['pa', 'li'])
})

it('keeps the light highlight on lines that are not being said', () => {
  expect(markedAt()).toEqual([])
})
