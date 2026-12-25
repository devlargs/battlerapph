import type { BattleReview, BattleReviewsPage } from '@battlerapph/data'

const EDIT_GRACE_MS = 60 * 1000

export function otherReviews(
  pages: BattleReviewsPage[],
  viewerId: string | null,
): BattleReview[] {
  const seen = new Set<string>()
  const reviews: BattleReview[] = []
  for (const page of pages) {
    for (const review of page.items) {
      if (seen.has(review.id) || review.author.id === viewerId) continue
      seen.add(review.id)
      reviews.push(review)
    }
  }
  return reviews
}

export function reviewWasEdited(review: Pick<BattleReview, 'createdAt' | 'updatedAt'>): boolean {
  return Date.parse(review.updatedAt) - Date.parse(review.createdAt) > EDIT_GRACE_MS
}

export function reviewDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function reviewCountLabel(total: number): string {
  return `${total.toLocaleString('en-US')} ${total === 1 ? 'review' : 'reviews'}`
}

export function averageLabel(average: number | null): string | null {
  return average === null ? null : average.toFixed(1)
}
