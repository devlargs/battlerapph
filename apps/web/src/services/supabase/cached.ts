const CACHE_TTL_MS = 60 * 60 * 1000

const cache = new Map<string, { value: unknown; fetchedAt: number }>()

export async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.fetchedAt < CACHE_TTL_MS) return hit.value as T
  const value = await load()
  cache.set(key, { value, fetchedAt: Date.now() })
  return value
}
