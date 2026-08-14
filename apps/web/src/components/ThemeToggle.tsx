import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type ThemePreference } from '#/hooks/use-theme'

const ORDER: Array<ThemePreference> = ['system', 'light', 'dark']

const META: Record<
  ThemePreference,
  { icon: typeof Sun; label: string; next: string }
> = {
  system: { icon: Monitor, label: 'System theme', next: 'light' },
  light: { icon: Sun, label: 'Light theme', next: 'dark' },
  dark: { icon: Moon, label: 'Dark theme', next: 'system' },
}

/**
 * Cycles system → light → dark → system. Defaults to system preference
 * (falling back to dark), persists any explicit choice to localStorage.
 */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { preference, setPreference } = useTheme()
  const { icon: Icon, label, next } = META[preference]

  return (
    <button
      type="button"
      onClick={() =>
        setPreference(ORDER[(ORDER.indexOf(preference) + 1) % ORDER.length])
      }
      aria-label={`${label}. Switch to ${next} theme.`}
      title={`${label} — click for ${next}`}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-line-strong hover:text-fg ${className}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  )
}
