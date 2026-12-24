import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import BattleDetail from '#/components/BattleDetail'
import { validateTimestampSearch } from '#/lib/watch-search'
import { siteUrl } from '#/config/site'
import { toBattleSeo } from '#/lib/seo/battle-seo'
import { seoHead } from '#/lib/seo/head-tags'
import { battleJsonLdScripts } from '#/lib/seo/json-ld'
import {
  battleDetailQueryOptions,
  battleEmceeBattlesQueryOptions,
  eventBattlesQueryOptions,
} from '@battlerapph/data'
import { formerSlugRedirect } from '#/lib/former-slug'

export const Route = createFileRoute('/_app/battles/$battleId/')({
  validateSearch: validateTimestampSearch,
  loader: async ({ context, params, location }) => {
    const battle = await context.queryClient
      .ensureQueryData(battleDetailQueryOptions(params.battleId))

    if (!battle) throw notFound()

    const currentSlug = formerSlugRedirect(params.battleId, battle)
    if (currentSlug) {
      throw redirect({
        to: '/battles/$battleId',
        params: { battleId: currentSlug },
        search: location.search,
        statusCode: 301,
      })
    }

    await Promise.allSettled([
      context.queryClient.ensureQueryData(eventBattlesQueryOptions(battle.event._id)),
      context.queryClient.ensureQueryData(battleEmceeBattlesQueryOptions(battle)),
    ])

    return { seo: toBattleSeo(battle) }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}

    const base = siteUrl()
    const head = seoHead(
      {
        title: loaderData.seo.title,
        description: loaderData.seo.description,
        canonicalPath: loaderData.seo.canonicalPath,
        imageUrl: loaderData.seo.image?.url,
        imageSize: loaderData.seo.image,
        type: 'video.other',
        noindex: !loaderData.seo.hasTranscript,
      },
      base,
    )

    return { ...head, scripts: battleJsonLdScripts(loaderData.seo, base) }
  },
  component: BattleDetailPage,
})

function BattleDetailPage() {
  const { battleId } = Route.useParams()
  const { t: initialTimestamp } = Route.useSearch()

  return (
    <BattleDetail
      battleId={battleId}
      initialTimestamp={initialTimestamp}
    />
  )
}
