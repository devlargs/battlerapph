import type {
  FeaturedBattleOfMonth,
  HomeBattle,
} from '#/services/supabase/types/home'
import {
  battleYoutubeThumbnail,
  extractYoutubeVideoId,
} from '#/services/supabase/battles'
import { callRpc } from '#/services/supabase/client'
import { resolveEmceeImage } from '#/services/supabase/emcees'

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
  return callRpc<FeaturedBattleOfMonth | null>('web_featured_battle', {
    p_month_year: monthYear ?? null,
  })
}

export async function fetchRecentBattlesWithVerses(
  limit = 4,
  excludeBattleId?: string,
): Promise<HomeBattle[]> {
  const battles = await callRpc<HomeBattle[] | null>('web_recent_battles', {
    p_limit: limit,
    p_exclude_battle_id: excludeBattleId ?? null,
  })
  return battles ?? []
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
  if (emcees.length === 0) return '-'
  if (emcees.length === 1) return emcees[0].alias
  return `${emcees[0].alias} vs ${emcees[1].alias}`
}
