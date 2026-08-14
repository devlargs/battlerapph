import { Moon, Sun } from 'lucide-react'
import { useTheme } from '#/hooks/use-theme'

/**
 * Straight light ⇄ dark switch.
 *
 * It reads the *resolved* theme rather than the stored preference, so a user
 * who is still on the `system` default (nothing in localStorage yet) sees the
 * icon for what is actually on screen, and one click commits the opposite as an
 * explicit choice. The three-way picker including `system` still lives on the
 * account settings page.
 */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolved, setPreference } = useTheme()
  const isDark = resolved === 'dark'
  const next = isDark ? 'light' : 'dark'

  return (
    <button
      type="button"
      onClick={() => setPreference(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-line-strong hover:text-fg ${className}`}
    >
      {isDark ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  )
}
