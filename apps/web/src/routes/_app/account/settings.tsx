import { createFileRoute } from '@tanstack/react-router'
import AccountSettings from '#/components/AccountSettings'
import { privatePageHead } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/account/settings')({
  head: () => privatePageHead('Settings'),
  component: AccountSettings,
})
