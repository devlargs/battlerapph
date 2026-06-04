import {
  GET_EMCEE_BY_ID,
  GET_EMCEE_BY_SLUG,
} from '#/services/graphql/queries/emcees'
import { GET_EMCEE_BATTLES } from '#/services/graphql/queries/battles'
import type { EmceeBattle, EmceeDetail } from '#/services/graphql/types/emcee'
import { fetchGraphQL } from '#/utils/fetchGraphQL'

function isEmceeId(value: string): boolean {
  return value.startsWith('emc_')
}

export async function fetchEmceeBySlugOrId(
  slugOrId: string,
): Promise<EmceeDetail | null> {
  if (isEmceeId(slugOrId)) {
    const data = await fetchGraphQL<{ emcee: EmceeDetail }, { id: string }>(
      GET_EMCEE_BY_ID,
      { id: slugOrId },
    )
    return data.emcee ?? null
  }

  const data = await fetchGraphQL<
    { getEmceeBySlug: EmceeDetail },
    { slug: string }
  >(GET_EMCEE_BY_SLUG, { slug: slugOrId })

  return data.getEmceeBySlug ?? null
}

export async function fetchEmceeBattles(emceeId: string): Promise<EmceeBattle[]> {
  const data = await fetchGraphQL<
    { getEmceeBattles: EmceeBattle[] },
    { id: string }
  >(GET_EMCEE_BATTLES, { id: emceeId })

  return data.getEmceeBattles ?? []
}

export function resolveEmceeImage(
  emcee: Pick<EmceeDetail, 'image' | 'imageSource'>,
): string | null {
  const url = emcee.image?.trim() || emcee.imageSource?.trim()
  return url || null
}

export function formatEmceeLocation(
  hometown?: EmceeDetail['hometown'],
): string | null {
  if (!hometown?.length) return null
  const primary = hometown[0]
  if (primary.city) {
    return `${primary.city}, ${primary.province}`
  }
  return primary.province
}

export function formatBattleDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}
