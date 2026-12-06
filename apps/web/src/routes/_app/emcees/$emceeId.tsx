import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import EmceeDetail from '#/components/EmceeDetail'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { personJsonLd } from '#/lib/seo/entity-json-ld'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import {
  emceeBattlesQueryOptions,
  emceeDetailQueryOptions,
} from '#/services/query-options/emcees'
import { stripHtml, truncate } from '@battlerapph/utils'
import { formerSlugRedirect } from '#/lib/former-slug'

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

    await context.queryClient
      .ensureQueryData(emceeBattlesQueryOptions(emcee._id))
      .catch(() => undefined)

    const slug = emcee.slug ?? emcee._id
    const summary = emcee.shortDescription ?? emcee.longDescription ?? ''

    return {
      jsonLd: {
        person: personJsonLd(emcee, siteUrl()),
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Emcees', path: '/emcees' },
          { name: emcee.alias, path: `/emcees/${slug}` },
        ],
      },
      seo: {
        title: truncate(`${emcee.alias} | Battle Rap Profile & Lyrics`, 70),
        description: truncate(
          summary
            ? stripHtml(summary)
            : `${emcee.alias} battle rap profile on Battle Rap PH: ${emcee.wins} wins, ${emcee.losses} losses, with full battle transcripts and lyrics.`,
          170,
        ),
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
        ldScript(loaderData.jsonLd.person),
      ],
    }
  },
  component: EmceeDetailPage,
})

function EmceeDetailPage() {
  const { emceeId } = Route.useParams()
  return <EmceeDetail emceeId={emceeId} />
}
