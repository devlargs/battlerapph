import { callRpc, client, DataError } from '../client'

export const BATTLE_REVIEWS_PAGE_SIZE = 20
export const BATTLE_REVIEW_MAX_LENGTH = 2000
export const BATTLE_REVIEW_MIN_RATING = 1
export const BATTLE_REVIEW_MAX_RATING = 5

export type BattleReview = {
  id: string
  rating: number
  body: string
  createdAt: string
  updatedAt: string
  author: { id: string; username: string }
}

export type BattleReviewsPage = {
  items: BattleReview[]
  total: number
  average: number | null
}

export type BattleReviewInput = {
  rating: number
  body: string
}

export const BATTLE_REVIEW_MESSAGES = {
  signedOut: 'Sign in to review this battle.',
  duplicate: 'You already reviewed this battle.',
  rateLimited: 'You are posting reviews too fast. Try again in an hour.',
  invalid: `A review needs a rating from 1 to 5 and 1 to ${BATTLE_REVIEW_MAX_LENGTH} characters of text.`,
  notAllowed: 'You cannot change this review.',
  failed: 'Could not save the review. Please try again.',
} as const

type WriteError = { code?: string; message?: string }

export function battleReviewInputError(input: BattleReviewInput): string | null {
  const length = input.body.trim().length
  const ratingOk =
    Number.isInteger(input.rating) &&
    input.rating >= BATTLE_REVIEW_MIN_RATING &&
    input.rating <= BATTLE_REVIEW_MAX_RATING
  return ratingOk && length >= 1 && length <= BATTLE_REVIEW_MAX_LENGTH
    ? null
    : BATTLE_REVIEW_MESSAGES.invalid
}

function writeError(error: WriteError): DataError {
  if (error.code === '23505') return new DataError(BATTLE_REVIEW_MESSAGES.duplicate)
  if (error.code === '54000') return new DataError(BATTLE_REVIEW_MESSAGES.rateLimited)
  if (error.code === '42501') return new DataError(BATTLE_REVIEW_MESSAGES.notAllowed)
  if (error.code === '23514' || error.code === '23503') {
    return new DataError(BATTLE_REVIEW_MESSAGES.invalid)
  }
  return new DataError(BATTLE_REVIEW_MESSAGES.failed)
}

async function signedInClient() {
  const supabase = await client()
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw new DataError(BATTLE_REVIEW_MESSAGES.signedOut)
  return supabase
}

function checked(input: BattleReviewInput): BattleReviewInput {
  const problem = battleReviewInputError(input)
  if (problem) throw new DataError(problem)
  return { rating: input.rating, body: input.body.trim() }
}

export async function fetchBattleReviews(
  battleId: string,
  offset = 0,
): Promise<BattleReviewsPage> {
  const page = await callRpc<BattleReviewsPage | null>('web_battle_reviews', {
    p_battle: battleId,
    p_limit: BATTLE_REVIEWS_PAGE_SIZE,
    p_offset: offset,
  })
  return {
    items: page?.items ?? [],
    total: page?.total ?? 0,
    average: page?.average ?? null,
  }
}

export async function fetchMyBattleReview(battleId: string): Promise<BattleReview | null> {
  const review = await callRpc<BattleReview | null>('web_my_battle_review', {
    p_battle: battleId,
  })
  return review ?? null
}

export async function createBattleReview(
  battleId: string,
  input: BattleReviewInput,
): Promise<void> {
  const values = checked(input)
  const supabase = await signedInClient()
  const { error } = await supabase
    .from('battle_reviews')
    .insert({ battle_id: battleId, ...values })
    .select('id')
  if (error) throw writeError(error)
}

async function expectChanged(response: {
  data: { id: string }[] | null
  error: WriteError | null
}): Promise<void> {
  if (response.error) throw writeError(response.error)
  if (!response.data || response.data.length === 0) {
    throw new DataError(BATTLE_REVIEW_MESSAGES.notAllowed)
  }
}

export async function updateBattleReview(
  reviewId: string,
  input: BattleReviewInput,
): Promise<void> {
  const values = checked(input)
  const supabase = await signedInClient()
  await expectChanged(
    await supabase.from('battle_reviews').update(values).eq('id', reviewId).select('id'),
  )
}

export async function deleteBattleReview(reviewId: string): Promise<void> {
  const supabase = await signedInClient()
  await expectChanged(
    await supabase.from('battle_reviews').delete().eq('id', reviewId).select('id'),
  )
}
