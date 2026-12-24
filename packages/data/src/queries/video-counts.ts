import { client, DataError } from '../client'
import type { BattleDetail } from '../types/battle'
import { readFailure } from './submit-failure'

export const VIDEO_COUNTS_MAX_AGE_MS = 24 * 60 * 60 * 1000

export type VideoCounts = Required<
  Pick<BattleDetail, 'youtubeViews' | 'youtubeLikes' | 'youtubeStatsUpdatedAt'>
>

export function videoCountsAreOld(
  battle: Pick<BattleDetail, 'youtubeVideoUrls' | 'youtubeStatsUpdatedAt'>,
  now: number,
): boolean {
  if (!battle.youtubeVideoUrls?.length) return false
  const countedAt = Date.parse(battle.youtubeStatsUpdatedAt ?? '')
  return Number.isNaN(countedAt) || now - countedAt >= VIDEO_COUNTS_MAX_AGE_MS
}

export async function refreshVideoCounts(battleSlug: string): Promise<VideoCounts | null> {
  const { data, error } = await (await client()).functions.invoke('youtube', {
    body: { action: 'refresh', battleSlug },
  })
  if (error) {
    const { message } = await readFailure(error)
    throw new DataError(message ?? 'Could not refresh the YouTube counts.')
  }
  if (typeof data?.views !== 'number' || typeof data?.likes !== 'number') return null
  return {
    youtubeViews: data.views,
    youtubeLikes: data.likes,
    youtubeStatsUpdatedAt: data.countedAt ?? null,
  }
}
