import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { tournamentDetailQueryOptions } from '@battlerapph/data'
import { truncate } from '@battlerapph/utils'
import TournamentDetail from '#/components/TournamentDetail'
import { siteUrl } from '#/config/site'
import { formerSlugRedirect } from '#/lib/former-slug'
import { seoHead } from '#/lib/seo/head-tags'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import { tournamentDescription } from '#/lib/seo/page-snippets'
import { buildBracketView } from '#/lib/tournament-view'

export const Route = createFileRoute('/_app/tournaments/$tournamentId')({
  loader: async ({ context, params, location }) => {
    const tournament = await context.queryClient.ensureQueryData(
      tournamentDetailQueryOptions(params.tournamentId),
    )

    if (!tournament) throw notFound()

    const currentSlug = formerSlugRedirect(params.tournamentId, tournament)
    if (currentSlug) {
      throw redirect({
        to: '/tournaments/$tournamentId',
        params: { tournamentId: currentSlug },
        search: location.search,
        statusCode: 301,
      })
    }

    const slug = tournament.slug ?? tournament._id

    return {
      crumbs: [
        { name: 'Home', path: '/' },
        { name: 'Tournaments', path: '/tournaments' },
        { name: tournament.name, path: `/tournaments/${slug}` },
      ],
      seo: {
        title: truncate(`${tournament.name} Bracket | Battle Rap PH`, 70),
        description: tournamentDescription(tournament, buildBracketView(tournament, false).champion),
        canonicalPath: `/tournaments/${slug}`,
        imageUrl: tournament.image ?? undefined,
      },
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}
    const base = siteUrl()
    return {
      ...seoHead(loaderData.seo, base),
      scripts: [ldScript(breadcrumbJsonLd(loaderData.crumbs, base))],
    }
  },
  component: TournamentDetailPage,
})

function TournamentDetailPage() {
  const { tournamentId } = Route.useParams()
  return <TournamentDetail tournamentId={tournamentId} />
}
