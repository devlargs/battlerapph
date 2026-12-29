import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'

import DeleteAccountSection, { DELETE_ACCOUNT_ANCHOR } from '#/components/DeleteAccountSection'
import { AccountFailed, AccountPage, LoadingAccount, LogInButton } from '#/components/account/AccountPage'
import PasswordSection from '#/components/account/PasswordSection'
import ProfilePictureSection from '#/components/account/ProfilePictureSection'
import UsernameSection from '#/components/account/UsernameSection'
import { useAccountStatus } from '#/hooks/use-account-status'
import { useHashAnchor } from '#/hooks/use-hash-anchor'
import { useAuthStore } from '#/store/useAuthStore'

export default function AccountSettings() {
  const status = useAccountStatus()
  const user = useAuthStore((state) => state.user)
  const anchor = useHashAnchor()

  useEffect(() => {
    if (anchor !== DELETE_ACCOUNT_ANCHOR) return
    document.getElementById(DELETE_ACCOUNT_ANCHOR)?.scrollIntoView?.()
  }, [anchor, status])

  return (
    <AccountPage
      title="Settings"
      intro={
        <>
          Your picture, username and password. The theme and spoilers are in{' '}
          <Link to="/account/preferences" className="wiki text-fg">
            Preferences
          </Link>
          .
        </>
      }
    >
      {status === 'checking' ? <LoadingAccount /> : null}
      {status === 'failed' ? <AccountFailed /> : null}
      {status === 'signed-out' ? (
        <div className="mt-8">
          <LogInButton />
        </div>
      ) : null}
      {user ? (
        <div key={user._id}>
          <ProfilePictureSection user={user} />
          <UsernameSection username={user.username ?? ''} />
          <PasswordSection user={user} />
        </div>
      ) : null}
      <DeleteAccountSection />
    </AccountPage>
  )
}
