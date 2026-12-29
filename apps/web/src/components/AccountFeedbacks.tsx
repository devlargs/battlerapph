import MyFeedbackSection from '#/components/MyFeedbackSection'
import { AccountFailed, AccountPage, LoadingAccount, LogInButton } from '#/components/account/AccountPage'
import { useAccountStatus } from '#/hooks/use-account-status'

export default function AccountFeedbacks() {
  const status = useAccountStatus()

  return (
    <AccountPage
      title="Feedbacks"
      intro="Corrections you sent and what happened to them. You can withdraw one while it is still pending."
    >
      {status === 'checking' ? <LoadingAccount /> : null}
      {status === 'failed' ? <AccountFailed /> : null}
      {status === 'signed-out' ? (
        <div className="mt-8">
          <p className="mb-4 text-base text-fg-muted">Log in to see what you sent.</p>
          <LogInButton />
        </div>
      ) : null}
      {status === 'signed-in' ? <MyFeedbackSection /> : null}
    </AccountPage>
  )
}
