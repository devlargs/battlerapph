import { describe, expect, it } from 'vitest'
import type { BattleReview } from '@battlerapph/data'
import {
  averageLabel,
  otherReviews,
  reviewCountLabel,
  reviewWasEdited,
} from './battle-reviews'

const review = (id: string, authorId: string): BattleReview => ({
  id,
  rating: 4,
  body: 'Close one',
  createdAt: '2026-12-25T00:00:00Z',
  updatedAt: '2026-12-25T00:00:00Z',
  author: { id: authorId, username: authorId },
})

const page = (items: BattleReview[]) => ({ items, total: 4, average: 4 })

describe('otherReviews', () => {
  it('joins pages, drops repeats and leaves out the viewer’s own review', () => {
    const pages = [
      page([review('rev_1', 'a'), review('rev_2', 'me')]),
      page([review('rev_2', 'me'), review('rev_1', 'a'), review('rev_3', 'b')]),
    ]

    expect(otherReviews(pages, 'me').map((item) => item.id)).toEqual(['rev_1', 'rev_3'])
    expect(otherReviews(pages, null).map((item) => item.id)).toEqual(['rev_1', 'rev_2', 'rev_3'])
  })
})

describe('labels', () => {
  it('marks a review edited only after the first minute', () => {
    expect(reviewWasEdited({ createdAt: '2026-12-25T00:00:00Z', updatedAt: '2026-12-25T00:00:30Z' })).toBe(false)
    expect(reviewWasEdited({ createdAt: '2026-12-25T00:00:00Z', updatedAt: '2026-12-25T00:05:00Z' })).toBe(true)
  })

  it('counts reviews in words', () => {
    expect([reviewCountLabel(0), reviewCountLabel(1), reviewCountLabel(1200)]).toEqual([
      '0 reviews',
      '1 review',
      '1,200 reviews',
    ])
  })

  it('shows the average to one decimal, or nothing', () => {
    expect([averageLabel(4), averageLabel(4.3), averageLabel(null)]).toEqual(['4.0', '4.3', null])
  })
})
