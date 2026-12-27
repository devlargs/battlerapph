import { createFileRoute } from '@tanstack/react-router'
import { leaguePath, leaguesQueryOptions } from '@battlerapph/data'
import Leagues from '#/components/Leagues'
import { siteUrl } from '#/config/site'
import { leagueRefJsonLd } from '#/lib/seo/entity-json-ld'
import { pageHead } from '#/lib/seo/head-tags'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import { leaguesDescription } from '#/lib/seo/page-snippets'
import { requireForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/leagues/')({
  loader: async ({ context }) => {
    const options = leaguesQueryOptions()
    await requireForSsr(context.queryClient, options)
    const leagues = context.queryClient.getQueryData(options.queryKey) ?? []

    return {
      seo: {
        title: 'Leagues | Philippine Battle Rap Leagues',
        description: leaguesDescription(leagues),
        canonicalPath: '/leagues',
      },
      scripts: listPageScripts(
        {
          name: 'Leagues',
          path: '/leagues',
          itemPaths: leagues.map(leaguePath),
          itemNames: leagues.map((league) => league.name),
          items: leagues.map((league) => leagueRefJsonLd(league, siteUrl())),
        },
        siteUrl(),
      ),
    }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: Leagues,
})
