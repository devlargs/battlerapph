import { createFileRoute } from '@tanstack/react-router'
import AccountFeedbacks from '#/components/AccountFeedbacks'
import { SITE_NAME } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/account/feedbacks')({
  head: () => ({
    meta: [
      { title: `Feedbacks | ${SITE_NAME}` },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: AccountFeedbacks,
})
