import {
  GET_FEATURED_BATTLE_OF_MONTH,
  GET_RECENT_BATTLES_WITH_VERSES,
} from '#/services/graphql/queries/home'
import type {
  FeaturedBattleOfMonth,
  HomeBattle,
} from '#/services/graphql/types/home'
import { resolveEmceeImage } from '#/services/graphql/emcees'
import { extractYoutubeVideoId } from '#/services/graphql/battles'
import { battleYoutubeThumbnail } from '#/services/meilisearch/battles'
import { fetchGraphQL } from '#/utils/fetchGraphQL'

export function currentMonthYear(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${now.getFullYear()}-${month}`
}

export function formatFeaturedMonthLabel(monthYear: string): string {
  const [year, month] = monthYear.split('-')
  const date = new Date(Number(year), Number(month) - 1, 1)
  if (Number.isNaN(date.getTime())) return monthYear
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export async function fetchFeaturedBattleOfMonth(
  monthYear?: string,
): Promise<FeaturedBattleOfMonth | null> {
  const data = await fetchGraphQL<
    { featuredBattleOfMonth: FeaturedBattleOfMonth | null },
    { monthYear?: string }
  >(GET_FEATURED_BATTLE_OF_MONTH, { monthYear })

  return data.featuredBattleOfMonth ?? null
}

export async function fetchRecentBattlesWithVerses(
  limit = 4,
  excludeBattleId?: string,
): Promise<HomeBattle[]> {
  const data = await fetchGraphQL<
    { recentBattlesWithVerses: HomeBattle[] },
    { input: { limit: number } }
  >(GET_RECENT_BATTLES_WITH_VERSES, { input: { limit: limit + (excludeBattleId ? 1 : 0) } })

  const battles = data.recentBattlesWithVerses ?? []
  if (!excludeBattleId) return battles.slice(0, limit)

  return battles.filter((b) => b._id !== excludeBattleId).slice(0, limit)
}

export function homeBattlePath(battle: HomeBattle): string {
  return `/battles/${battle.slug ?? battle._id}`
}

export function homeBattleThumbnail(battle: HomeBattle): string | undefined {
  const ytId =
    battle.youtubeId ??
    (battle as { youtubeVideoUrls?: string[] }).youtubeVideoUrls?.[0]
  const resolved =
    typeof ytId === 'string' && ytId.includes('http')
      ? extractYoutubeVideoId(ytId)
      : ytId ?? null
  return battleYoutubeThumbnail(resolved) ?? undefined
}

export function homeBattleLeague(battle: HomeBattle): string {
  return battle.event.league?.name ?? 'Unknown League'
}

export function homeEmceeAvatar(emcee: HomeBattle['emcees'][number]): string | undefined {
  return resolveEmceeImage(emcee) ?? undefined
}

export function homeEmceeMatchup(emcees: HomeBattle['emcees']): string {
  if (emcees.length === 0) return '—'
  if (emcees.length === 1) return emcees[0].alias
  return `${emcees[0].alias} vs ${emcees[1].alias}`
}
