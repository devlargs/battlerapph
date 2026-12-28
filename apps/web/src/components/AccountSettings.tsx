import { ArrowLeft, EyeOff, Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type ThemePreference } from '#/hooks/use-theme'
import { useHideResults } from '#/hooks/use-hide-results'
import DeleteAccountSection from '#/components/DeleteAccountSection'
import MyFeedbackSection from '#/components/MyFeedbackSection'
import SetPasswordSection from '#/components/SetPasswordSection'

interface AccountSettingsProps {
  onNavigate: (path: string) => void
}

const THEME_OPTIONS: Array<{
  value: ThemePreference
  label: string
  icon: typeof Sun
}> = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

export default function AccountSettings({ onNavigate }: AccountSettingsProps) {
  const { hideResults, setHideResults, followsAccount } = useHideResults()

  const { preference, resolved, setPreference } = useTheme()

  const handleToggle = () => setHideResults(!hideResults)

  return (
    <div className="shell py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Home
        </button>

        <header className="mt-4 pb-2">
          <p className="strap">Account</p>
          <h1 className="mt-3 font-display text-display-s uppercase text-fg">Settings</h1>
          <p className="mt-4 max-w-measure text-base leading-normal text-fg-muted">
            {followsAccount
              ? 'Hide results is saved to your account and applies on every device. The theme is kept in this browser.'
              : 'Preferences are kept in this browser. Sign in to keep Hide results on every device.'}
          </p>
        </header>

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

            <button
              type="button"
              role="switch"
              aria-checked={hideResults}
              aria-label="Hide results"
              onClick={handleToggle}
              className={`relative mt-0.5 h-7 w-12 shrink-0 border transition-colors duration-[--dur-fast] ease-out ${
                hideResults
                  ? 'border-accent bg-accent'
                  : 'border-line-strong bg-surface-2'
              }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-[1.375rem] w-[1.375rem] transition-transform duration-[--dur-fast] ease-out ${
                  hideResults ? 'translate-x-5 bg-accent-fg' : 'translate-x-0 bg-fg-muted'
                }`}
              />
            </button>
          </div>

          {hideResults ? (
            <p className="mt-4 border-l-[3px] border-accent bg-accent-soft px-4 py-3 text-sm text-fg">
              Spoiler mode is on. Results are masked on battle pages.
            </p>
          ) : null}
        </section>

        <MyFeedbackSection />

        <SetPasswordSection />

        <DeleteAccountSection />
      </div>
    </div>
  )
}
