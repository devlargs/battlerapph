import { createFileRoute, notFound } from '@tanstack/react-router'
import BattleWatch from '#/components/BattleWatch'
import { validateTimestampSearch } from '#/lib/watch-search'
import { siteUrl } from '#/config/site'
import { toBattleSeo } from '#/lib/seo/battle-seo'
import { seoHead } from '#/lib/seo/head-tags'
import {
  battleDetailQueryOptions,
  eventBattlesQueryOptions,
} from '#/services/query-options/battles'
import { isMissingRecordError } from '#/utils/fetchGraphQL'

export const Route = createFileRoute('/_app/battles/$battleId/watch')({
  validateSearch: validateTimestampSearch,
  loader: async ({ context, params }) => {
    const battle = await context.queryClient
      .ensureQueryData(battleDetailQueryOptions(params.battleId))
      .catch((error: unknown) => {
        if (isMissingRecordError(error)) return null
        throw error
      })

    if (!battle) throw notFound()

    await context.queryClient
      .ensureQueryData(eventBattlesQueryOptions(battle.event._id))
      .catch(() => undefined)

    return { seo: toBattleSeo(battle) }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}

    return seoHead(
      {
        title: `${loaderData.seo.name} — Watch with Transcript`,
        description: loaderData.seo.description,
        canonicalPath: `${loaderData.seo.canonicalPath}/watch`,
        imageUrl: loaderData.seo.imageUrl,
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
