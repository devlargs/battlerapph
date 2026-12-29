import { createFileRoute } from '@tanstack/react-router'
import AccountFeedbacks from '#/components/AccountFeedbacks'
import { privatePageHead } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/account/feedbacks')({
  head: () => privatePageHead('Feedbacks'),
  component: AccountFeedbacks,
})
