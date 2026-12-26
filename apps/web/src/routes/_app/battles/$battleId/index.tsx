import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import BattleDetail from '#/components/BattleDetail'
import { validateTimestampSearch } from '#/lib/watch-search'
import { siteUrl } from '#/config/site'
import { toBattleSeo } from '#/lib/seo/battle-seo'
import { pageHead } from '#/lib/seo/head-tags'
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

    const seo = toBattleSeo(battle)

    return {
      seo: {
        title: seo.title,
        description: seo.description,
        canonicalPath: seo.canonicalPath,
        imageUrl: seo.image?.url,
        imageSize: seo.image,
        type: seo.youtubeId ? ('video.other' as const) : ('website' as const),
        noindex: !seo.hasTranscript,
      },
      scripts: battleJsonLdScripts(seo, siteUrl()),
    }
  },
  head: ({ loaderData }) => pageHead(loaderData),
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
