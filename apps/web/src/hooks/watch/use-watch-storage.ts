export function readWatchStorage<T>(key: string): T | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return undefined
    return JSON.parse(raw) as T
  } catch {
    return undefined
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function getWatchStorage<T>(key: string): Promise<Record<string, T | undefined>> {
  return Promise.resolve({ [key]: readWatchStorage<T>(key) })
}

export function setWatchStorage(key: string, value: unknown): Promise<void> {
  writeJson(key, value)
  return Promise.resolve()
}
