import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import EmceeDetail from '#/components/EmceeDetail'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { profilePageJsonLd } from '#/lib/seo/entity-json-ld'
import { emceeDescription, emceeLeagues, emceeSnippet } from '#/lib/seo/page-snippets'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import {
  emceeBattlesQueryOptions,
  emceeDetailQueryOptions,
  emceeLatestEventsQueryOptions,
} from '@battlerapph/data'
import { formerSlugRedirect } from '#/lib/former-slug'
import { loadMainList } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/emcees/$emceeId')({
  loader: async ({ context, params, location }) => {
    const emcee = await context.queryClient
      .ensureQueryData(emceeDetailQueryOptions(params.emceeId))

    if (!emcee) throw notFound()

    const currentSlug = formerSlugRedirect(params.emceeId, emcee)
    if (currentSlug) {
      throw redirect({
        to: '/emcees/$emceeId',
        params: { emceeId: currentSlug },
        search: location.search,
        statusCode: 301,
      })
    }

    const [battles, events] = await Promise.all([
      loadMainList(context.queryClient, emceeBattlesQueryOptions(emcee._id)),
      context.queryClient
        .ensureQueryData(emceeLatestEventsQueryOptions(emcee._id))
        .catch(() => []),
    ])

    const slug = emcee.slug ?? emcee._id
    const snippet = emceeSnippet(emcee, battles)

    return {
      jsonLd: {
        profile: profilePageJsonLd(emcee, siteUrl(), {
          leagues: emceeLeagues(battles),
          events,
          description: emceeDescription(emcee, battles),
        }),
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Emcees', path: '/emcees' },
          { name: emcee.alias, path: `/emcees/${slug}` },
        ],
      },
      seo: {
        ...snippet,
        canonicalPath: `/emcees/${slug}`,
        imageUrl: emcee.imageSource ?? emcee.image ?? undefined,
      },
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}

    const base = siteUrl()

    return {
      ...seoHead({ ...loaderData.seo, type: 'profile' }, base),
      scripts: [
        ldScript(breadcrumbJsonLd(loaderData.jsonLd.crumbs, base)),
        ldScript(loaderData.jsonLd.profile),
      ],
    }
  },
  component: EmceeDetailPage,
})

function EmceeDetailPage() {
  const { emceeId } = Route.useParams()
  return <EmceeDetail emceeId={emceeId} />
}
