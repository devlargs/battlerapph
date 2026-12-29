import { createFileRoute } from '@tanstack/react-router'
import AccountPreferences from '#/components/AccountPreferences'
import { privatePageHead } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/account/preferences')({
  head: () => privatePageHead('Preferences'),
  component: AccountPreferences,
})
