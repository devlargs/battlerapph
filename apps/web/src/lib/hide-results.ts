export const HIDE_RESULTS_ATTRIBUTE = 'data-hide-results'

export type BrowserHideResults = {
  value: boolean
  accountId: string | null
}

export function shouldCarryIntoAccount(
  browser: BrowserHideResults,
  accountValue: boolean,
): boolean {
  return browser.value && browser.accountId === null && !accountValue
}

export function parseBrowserHideResults(
  value: string | null,
  accountId: string | null,
): BrowserHideResults {
  return { value: value === 'true', accountId: accountId || null }
}
