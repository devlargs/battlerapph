import { EyeOff, Monitor, Moon, Sun } from 'lucide-react'
import { AccountPage } from '#/components/account/AccountPage'
import PrivacySection from '#/components/PrivacySection'
import { SettingSwitch } from '#/components/ui/SettingSwitch'
import { useHideResults } from '#/hooks/use-hide-results'
import { useTheme, type ThemePreference } from '#/hooks/use-theme'

const THEME_OPTIONS: Array<{
  value: ThemePreference
  label: string
  icon: typeof Sun
}> = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

export default function AccountPreferences() {
  const { hideResults, setHideResults, followsAccount } = useHideResults()
  const { preference, resolved, setPreference } = useTheme()

  const handleToggle = () => setHideResults(!hideResults)

  return (
    <AccountPage
      title="Preferences"
      intro={
        followsAccount
          ? 'Hide results and Privacy are saved to your account and apply on every device. The theme is kept in this browser.'
          : 'Preferences are kept in this browser. Sign in to keep Hide results on every device.'
      }
    >
      <section className="mt-12">
        <div className="section-head">
          <h2>Appearance</h2>
          <span className="text-sm text-fg-subtle">Currently {resolved}</span>
        </div>

        <fieldset>
          <legend className="sr-only">Theme</legend>
          <div className="grid grid-cols-3 border border-line-strong">
            {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
              const active = preference === value
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPreference(value)}
                  aria-pressed={active}
                  className={`flex min-h-[4.5rem] min-w-0 flex-col items-center justify-center gap-2 border-line-strong px-3 py-3 transition-colors duration-[--dur-fast] ease-out [&:not(:first-child)]:border-l ${
                    active
                      ? 'bg-fg text-fg-inverse'
                      : 'bg-bg text-fg-muted hover:bg-surface hover:text-fg'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap font-display text-lg font-bold uppercase leading-none tracking-[0.04em]">
                    {label}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>
        <p className="mt-3 text-sm leading-normal text-fg-muted">
          System follows your device setting and falls back to dark.
        </p>
      </section>

      <section className="mt-12">
        <div className="section-head">
          <h2>Spoilers</h2>
        </div>

        <div className="flex items-start justify-between gap-5 py-2">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-base font-semibold text-fg">
              <EyeOff className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
              Hide results
            </p>
            <p className="mt-1.5 text-sm leading-normal text-fg-muted">
              Community verdicts, judge scores, and battle outcomes stay hidden
              until you choose to reveal them.
            </p>
          </div>

          <SettingSwitch label="Hide results" checked={hideResults} onToggle={handleToggle} />
        </div>

        {hideResults ? (
          <p className="mt-4 border-l-[3px] border-accent bg-accent-soft px-4 py-3 text-sm text-fg">
            Spoiler mode is on. Results are hidden on battle, emcee, event, league and
            tournament pages.
          </p>
        ) : null}
      </section>

      <PrivacySection />
    </AccountPage>
  )
}
