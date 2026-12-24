import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { tournamentDetailQueryOptions } from '@battlerapph/data'
import TournamentDetail from '#/components/TournamentDetail'
import { siteUrl } from '#/config/site'
import { formerSlugRedirect } from '#/lib/former-slug'
import { tournamentJsonLd } from '#/lib/seo/entity-json-ld'
import { seoHead } from '#/lib/seo/head-tags'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { tournamentDescription, tournamentTitle } from '#/lib/seo/page-snippets'
import { bracketBattles, buildBracketView } from '#/lib/tournament-view'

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

    const view = buildBracketView(tournament, false)
    const battles = bracketBattles(view)
    const description = tournamentDescription(tournament, view.champion)

    return {
      jsonLd: {
        event: tournamentJsonLd(tournament, siteUrl(), description),
        battles: battles.length
          ? itemListJsonLd(
              {
                name: `${tournament.name} battles`,
                itemPaths: battles.map((battle) => `/battles/${battle.slug ?? battle._id}`),
                itemNames: battles.map((battle) => battle.name),
              },
              siteUrl(),
            )
          : null,
      },
      crumbs: [
        { name: 'Home', path: '/' },
        { name: 'Tournaments', path: '/tournaments' },
        { name: tournament.name, path: `/tournaments/${slug}` },
      ],
      seo: {
        title: tournamentTitle(tournament, Boolean(view.champion)),
        description,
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
      scripts: [
        ldScript(breadcrumbJsonLd(loaderData.crumbs, base)),
        ...(loaderData.jsonLd.event ? [ldScript(loaderData.jsonLd.event)] : []),
        ...(loaderData.jsonLd.battles ? [ldScript(loaderData.jsonLd.battles)] : []),
      ],
    }
  },
  component: TournamentDetailPage,
})

function TournamentDetailPage() {
  const { tournamentId } = Route.useParams()
  return <TournamentDetail tournamentId={tournamentId} />
}
