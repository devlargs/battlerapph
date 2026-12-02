import { getMeilisearchConfig } from '#/config/meilisearch'

export class MeilisearchError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MeilisearchError'
  }
}

export async function meilisearchRequest<T>(
  path: string,
  body: unknown,
): Promise<T> {
  const { host, apiKey, isConfigured } = getMeilisearchConfig()

  if (!isConfigured) {
    throw new MeilisearchError(
      'Search is not configured. Set VITE_MEILISEARCH_HOST and VITE_MEILISEARCH_API_KEY.',
    )
  }

  const response = await fetch(`${host}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new MeilisearchError(detail || `Search failed (${response.status})`)
  }

  return (await response.json()) as T
}
