import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import BattleWatch from '#/components/BattleWatch'
import { validateTimestampSearch } from '#/lib/watch-search'
import { siteUrl } from '#/config/site'
import { toBattleSeo } from '#/lib/seo/battle-seo'
import { seoHead } from '#/lib/seo/head-tags'
import { battleDetailQueryOptions, eventBattlesQueryOptions } from '@battlerapph/data'
import { formerSlugRedirect } from '#/lib/former-slug'

export const Route = createFileRoute('/_app/battles/$battleId/watch')({
  validateSearch: validateTimestampSearch,
  loader: async ({ context, params, location }) => {
    const battle = await context.queryClient
      .ensureQueryData(battleDetailQueryOptions(params.battleId))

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

    await context.queryClient
      .ensureQueryData(eventBattlesQueryOptions(battle.event._id))
      .catch(() => undefined)

    return { seo: toBattleSeo(battle) }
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

  return (
    <BattleWatch
      battleId={battleId}
      initialTimestamp={initialTimestamp}
    />
  )
}
