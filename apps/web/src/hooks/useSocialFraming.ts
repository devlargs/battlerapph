import type { SocialEmbed } from '#/lib/social-embed'
import { useApiQuery } from '#/utils/query-helpers'

const ANSWER_TIMEOUT_MS = 6000

export type SocialFraming = 'checking' | 'framed' | 'refused'

async function hasFullCard(href: string): Promise<boolean> {
  const response = await fetch(`/social/facebook?${new URLSearchParams({ page: href })}`, {
    signal: AbortSignal.timeout(ANSWER_TIMEOUT_MS),
  })
  if (!response.ok) return false
  const { framed } = (await response.json()) as { framed: boolean }
  return framed
}

export function useSocialFraming(embed: SocialEmbed | null, href: string): SocialFraming {
  const mustAsk = Boolean(embed?.framedOnlyWithFullCard)
  const { data, isError } = useApiQuery({
    queryKey: ['social-framing', href],
    queryFn: () => hasFullCard(href),
    enabled: mustAsk,
    retry: 0,
  })

  if (!embed) return 'refused'
  if (!mustAsk || data) return 'framed'
  return data === false || isError ? 'refused' : 'checking'
}
