import { STORAGE } from '#/constants/storage'
import { env } from '#/lib/env'

export class GraphQLError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'GraphQLError'
  }
}

export function isMissingRecordError(error: unknown): boolean {
  if (!(error instanceof GraphQLError)) return false
  return /cannot return null for non-nullable field/i.test(error.message)
}

function getAuthHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const token = localStorage.getItem(STORAGE.accessToken)
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

export async function fetchGraphQL<TData, TVariables extends Record<string, unknown>>(
  query: string,
  variables?: TVariables,
): Promise<TData> {
  const url = env.graphqlUrl
  if (!url) {
    throw new GraphQLError('NEXT_PUBLIC_API_URL is not configured')
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify({ query, variables }),
  })

  if (!response.ok) {
    throw new GraphQLError(`GraphQL request failed (${response.status})`)
  }

  const payload = (await response.json()) as {
    data?: TData
    errors?: Array<{ message: string }>
  }

  if (payload.errors?.length) {
    throw new GraphQLError(payload.errors[0]?.message ?? 'GraphQL error')
  }

  if (!payload.data) {
    throw new GraphQLError('GraphQL response missing data')
  }

  return payload.data
}
