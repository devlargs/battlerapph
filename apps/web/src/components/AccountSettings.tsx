import { ArrowLeft, EyeOff, Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type ThemePreference } from '#/hooks/use-theme'
import { useHideResults } from '#/hooks/use-hide-results'
import DeleteAccountSection from '#/components/DeleteAccountSection'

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
    <div className="shell py-8">
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="label inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Home
        </button>

        <header className="mt-6 border-b border-line-strong pb-6">
          <p className="label text-fg-subtle">Account</p>
          <h1 className="mt-2 font-display text-display-s text-fg">Settings</h1>
          <p className="mt-3 text-sm leading-normal text-fg-muted">
            {followsAccount
              ? 'Hide results is saved to your account and applies on every device. The theme is kept in this browser.'
              : 'Preferences are kept in this browser. Sign in to keep Hide results on every device.'}
          </p>
        </header>

        <section className="mt-10">
          <div className="section-head">
            <h2>Appearance</h2>
            <span className="label text-fg-subtle">Currently {resolved}</span>
          </div>

          <fieldset>
            <legend className="sr-only">Theme</legend>
            <div className="grid grid-cols-3 gap-px border border-line bg-line">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
                const active = preference === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setPreference(value)}
                    aria-pressed={active}
                    className={`flex min-w-0 flex-col items-center gap-2 px-3 py-4 transition-colors duration-[--dur-fast] ease-out ${
                      active
                        ? 'bg-accent-soft text-accent'
                        : 'bg-bg text-fg-muted hover:bg-surface hover:text-fg'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap text-2xs font-bold uppercase tracking-label">
                      {label}
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>
          <p className="mt-3 text-xs leading-normal text-fg-muted">
            System follows your device setting and falls back to dark.
          </p>
        </section>

        <section className="mt-10">
          <div className="section-head">
            <h2>Spoilers</h2>
          </div>

          <div className="flex items-start justify-between gap-5 border-y border-line py-4">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-semibold text-fg">
                <EyeOff className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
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
              className={`relative h-6 w-11 shrink-0 border transition-colors duration-[--dur-fast] ease-out ${
                hideResults
                  ? 'border-accent bg-accent'
                  : 'border-line-strong bg-surface-2'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 transition-[left] duration-[--dur-fast] ease-out ${
                  hideResults ? 'left-[1.375rem] bg-accent-fg' : 'left-0.5 bg-fg-muted'
                }`}
              />
            </button>
          </div>

          {hideResults ? (
            <p className="mt-3 border-l-2 border-accent bg-accent-soft px-4 py-3 text-sm text-fg">
              Spoiler mode is on. Results are masked on battle pages.
            </p>
          ) : null}
        </section>

        <DeleteAccountSection />
      </div>
    </div>
  )
}
