import { describe, expect, it } from 'vitest'
import { pageWindow } from './page-window'

describe('pageWindow', () => {
  it.each([
    [1, 57, [1, 2, 'gap', 57]],
    [30, 57, [1, 'gap', 29, 30, 31, 'gap', 57]],
    [57, 57, [1, 'gap', 56, 57]],
    [1, 2, [1, 2]],
    [2, 3, [1, 2, 3]],
  ])('page %i of %i', (page, total, expected) => {
    expect(pageWindow(page, total)).toEqual(expected)
  })

  it('shows a single skipped page instead of a gap', () => {
    expect(pageWindow(4, 8)).toEqual([1, 2, 3, 4, 5, 'gap', 8])
    expect(pageWindow(1, 4)).toEqual([1, 2, 3, 4])
  })
})
