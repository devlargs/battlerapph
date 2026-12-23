import { createFileRoute } from '@tanstack/react-router'
import LegalPage from '#/components/LegalPage'
import { siteUrl } from '#/config/site'
import { PRIVACY_POLICY } from '#/constants/legal'
import { seoHead } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/privacy')({
  head: () =>
    seoHead(
      {
        title: 'Privacy policy | Battle Rap PH',
        description:
          'How Battle Rap PH and its mobile app handle your data: what accounts store, no advertising cookies, and no analytics in the app.',
        canonicalPath: '/privacy',
      },
      siteUrl(),
    ),
  component: () => <LegalPage document={PRIVACY_POLICY} />,
})
