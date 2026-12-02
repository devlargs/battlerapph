import { createFileRoute } from '@tanstack/react-router'
import AccountSettings from '#/components/AccountSettings'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/account/settings')({
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: AccountSettingsPage,
})

function AccountSettingsPage() {
  const onNavigate = useAppNavigate()
  return <AccountSettings onNavigate={onNavigate} />
}
