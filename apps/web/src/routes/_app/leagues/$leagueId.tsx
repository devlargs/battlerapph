import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { leagueDetailQueryOptions, leaguePath, tournamentsQueryOptions } from '@battlerapph/data'
import LeagueDetail from '#/components/LeagueDetail'
import { siteUrl } from '#/config/site'
import { formerSlugRedirect } from '#/lib/former-slug'
import { leagueJsonLd } from '#/lib/seo/entity-json-ld'
import { seoHead } from '#/lib/seo/head-tags'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import { leagueSnippet } from '#/lib/seo/page-snippets'

export const Route = createFileRoute('/_app/leagues/$leagueId')({
  loader: async ({ context, params, location }) => {
    const league = await context.queryClient
      .ensureQueryData(leagueDetailQueryOptions(params.leagueId))

    if (!league) throw notFound()

    const currentSlug = formerSlugRedirect(params.leagueId, league)
    if (currentSlug) {
      throw redirect({
        to: '/leagues/$leagueId',
        params: { leagueId: currentSlug },
        search: location.search,
        statusCode: 301,
      })
    }

    await context.queryClient
      .ensureQueryData(tournamentsQueryOptions({ leagueId: league._id }))
      .catch(() => undefined)

    const canonicalPath = leaguePath(league)

    return {
      jsonLd: {
        league: leagueJsonLd(league, siteUrl()),
        crumbs: [
          { name: 'Home', path: '/' },
          { name: league.name, path: canonicalPath },
        ],
      },
      seo: {
        ...leagueSnippet(league),
        canonicalPath,
      },
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}

    const base = siteUrl()

    return {
      ...seoHead(loaderData.seo, base),
      scripts: [
        ldScript(breadcrumbJsonLd(loaderData.jsonLd.crumbs, base)),
        ldScript(loaderData.jsonLd.league),
      ],
    }
  },
  component: LeagueDetailPage,
})

function LeagueDetailPage() {
  const { leagueId } = Route.useParams()
  return <LeagueDetail leagueId={leagueId} />
}
