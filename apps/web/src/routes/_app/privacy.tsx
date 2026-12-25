import { createFileRoute } from '@tanstack/react-router'
import LegalPage from '#/components/LegalPage'
import { siteUrl } from '#/config/site'
import { PRIVACY_POLICY } from '#/constants/legal'
import { pageHead } from '#/lib/seo/head-tags'
import { textPageScripts } from '#/lib/seo/json-ld'

export const Route = createFileRoute('/_app/privacy')({
  loader: () => ({
    seo: {
      title: 'Privacy policy | Battle Rap PH',
      description:
        'How Battle Rap PH and its mobile app handle your data: what accounts store, no advertising cookies, and no analytics in the app.',
      canonicalPath: '/privacy',
    },
    scripts: textPageScripts({ name: PRIVACY_POLICY.title, path: '/privacy' }, siteUrl()),
  }),
  head: ({ loaderData }) => pageHead(loaderData),
  component: () => <LegalPage document={PRIVACY_POLICY} />,
})
