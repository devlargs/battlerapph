import { createFileRoute } from '@tanstack/react-router'
import AccountPreferences from '#/components/AccountPreferences'
import { SITE_NAME } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/account/preferences')({
  head: () => ({
    meta: [
      { title: `Preferences | ${SITE_NAME}` },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: AccountPreferences,
})
