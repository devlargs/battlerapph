export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export function parseThemePreference(raw: unknown): ThemePreference {
  return raw === 'system' || raw === 'light' || raw === 'dark' ? raw : 'dark'
}
