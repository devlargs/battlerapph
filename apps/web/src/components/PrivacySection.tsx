import { Globe } from 'lucide-react'

import { SettingSwitch } from '#/components/ui/SettingSwitch'
import { UserLink } from '#/components/ui/UserLink'
import { useShowFeedback } from '#/hooks/use-show-feedback'

export default function PrivacySection() {
  const { user, showFeedback, toggle } = useShowFeedback()

  if (!user) return null

  return (
    <section className="mt-12" aria-labelledby="privacy-heading">
      <div className="section-head">
        <h2 id="privacy-heading">Privacy</h2>
      </div>

      <div className="flex items-start justify-between gap-5 py-2">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-base font-semibold text-fg">
            <Globe className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
            Show my feedback publicly
          </p>
          <p className="mt-1.5 text-sm leading-normal text-fg-muted">
            Anyone can see all the feedback you sent, including pending and rejected items, and pages
            updated with your corrections name you. Withdrawn items and pictures stay private.
            Annotations always show on your page, because they already carry your name.
          </p>
        </div>
        <SettingSwitch label="Show my feedback publicly" checked={showFeedback} onToggle={toggle} />
      </div>

      {user.username ? (
        <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-fg-muted">
          Your public page:
          <UserLink
            username={user.username}
            className="wiki inline-flex min-h-11 min-w-0 items-center text-fg [overflow-wrap:anywhere]"
          />
        </p>
      ) : null}
    </section>
  )
}
