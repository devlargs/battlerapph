import { createFileRoute } from '@tanstack/react-router'
import ReferenceStats from '#/components/ReferenceStats'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { referenceLeaderboardsQueryOptions } from '#/services/query-options/site'
import { prefetchForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/stats/')({
  loader: async ({ context }) => {
    await prefetchForSsr(
      context.queryClient,
      referenceLeaderboardsQueryOptions(),
    )
  },
  head: () =>
    seoHead(
      {
        title: 'Stats — Most Referenced Emcees & Battles',
        description:
          'Leaderboards from the Battle Rap PH archive: who gets name-dropped most, and which battles get referenced again and again.',
        canonicalPath: '/stats',
      },
      siteUrl(),
    ),
  component: StatsPage,
})

function StatsPage() {
  return <ReferenceStats />
}
