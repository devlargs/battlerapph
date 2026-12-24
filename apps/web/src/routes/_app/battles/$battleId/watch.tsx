import { ClientOnly, createFileRoute, notFound, redirect } from '@tanstack/react-router'
import BattleWatch from '#/components/BattleWatch'
import { WatchLoadingFrame } from '#/components/watch-sidebar/WatchLoadingFrame'
import { toWatchFrame } from '#/lib/watch-frame'
import { validateTimestampSearch } from '#/lib/watch-search'
import { siteUrl } from '#/config/site'
import { toBattleSeo } from '#/lib/seo/battle-seo'
import { seoHead } from '#/lib/seo/head-tags'
import { battleDetailQueryOptions } from '@battlerapph/data'
import { formerSlugRedirect } from '#/lib/former-slug'

export const Route = createFileRoute('/_app/battles/$battleId/watch')({
  validateSearch: validateTimestampSearch,
  loader: async ({ context, params, location }) => {
    const battleQuery = battleDetailQueryOptions(params.battleId)
    const battle = await context.queryClient.ensureQueryData(battleQuery)

    if (import.meta.env.SSR) {
      context.queryClient.removeQueries({ queryKey: battleQuery.queryKey, exact: true })
    }

    if (!battle) throw notFound()

    const currentSlug = formerSlugRedirect(params.battleId, battle)
    if (currentSlug) {
      throw redirect({
        to: '/battles/$battleId/watch',
        params: { battleId: currentSlug },
        search: location.search,
        statusCode: 301,
      })
    }

    const { name, description, canonicalPath, image } = toBattleSeo(battle)
    return { seo: { name, description, canonicalPath, image }, frame: toWatchFrame(battle) }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}

    return seoHead(
      {
        title: `${loaderData.seo.name} | Watch with Transcript`,
        description: loaderData.seo.description,
        canonicalPath: loaderData.seo.canonicalPath,
        imageUrl: loaderData.seo.image?.url,
        imageSize: loaderData.seo.image,
        type: 'video.other',
        noindex: true,
      },
      siteUrl(),
    )
  },
  component: BattleWatchPage,
})

function BattleWatchPage() {
  const { battleId } = Route.useParams()
  const { t: initialTimestamp } = Route.useSearch()
  const { frame } = Route.useLoaderData()

  return (
    <ClientOnly fallback={<WatchLoadingFrame frame={frame} />}>
      <BattleWatch
        battleId={battleId}
        frame={frame}
        initialTimestamp={initialTimestamp}
      />
    </ClientOnly>
  )
}
