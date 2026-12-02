import { STORAGE } from '#/constants/storage'
import { env } from '#/lib/env'

export type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export class ApiError extends Error {
  readonly status: number
  readonly details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.status = status
    this.details = details
  }
}

export interface RequestApiOptions<TQuery, TBody> {
  method?: RequestMethod
  query?: TQuery
  body?: TBody
  headers?: Record<string, string>
  withAuth?: boolean
  signal?: AbortSignal
  retry?: number
}

function buildQueryString<TQuery extends Record<string, unknown> | undefined>(
  query: TQuery,
): string {
  if (!query) return ''
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, String(v)))
    } else {
      params.set(key, String(value))
    }
  })
  const qs = params.toString()
  return qs ? `?${qs}` : ''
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

export function clearAuthState(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(STORAGE.accessToken)
    window.dispatchEvent(new CustomEvent('auth:logout'))
  } catch {
    // ignore
  }
}

export async function requestApi<
  TResponse,
  TBody = unknown,
  TQuery extends Record<string, unknown> | undefined = undefined,
>(path: string, options?: RequestApiOptions<TQuery, TBody>): Promise<TResponse> {
  const baseUrl = env.httpUrl
  if (!baseUrl) {
    throw new Error('NEXT_PUBLIC_HTTP_URL environment variable is not defined')
  }

  const method: RequestMethod =
    options?.method ?? (options?.body ? 'POST' : 'GET')
  const queryString = buildQueryString(options?.query)
  const url = `${baseUrl}${path}${queryString}`

  const isJsonBody =
    options?.body != null &&
    typeof options.body === 'object' &&
    !(options.body instanceof FormData)

  const headers: Record<string, string> = {
    ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
    ...(options?.withAuth ? getAuthHeader() : {}),
    ...(options?.headers ?? {}),
  }

  const fetchInit: RequestInit = {
    method,
    headers,
    body: isJsonBody
      ? JSON.stringify(options?.body)
      : (options?.body as BodyInit | null | undefined),
    signal: options?.signal,
  }

  const maxRetry = options?.retry ?? 0
  let attempt = 0

  while (true) {
    try {
      const response = await fetch(url, fetchInit)
      if (!response.ok) {
        if (response.status === 401 && options?.withAuth) {
          clearAuthState()
        }

        let errorDetails: unknown
        try {
          errorDetails = await response.json()
        } catch {
          // ignore
        }
        throw new ApiError(
          `HTTP ${response.status}`,
          response.status,
          errorDetails,
        )
      }

      if (response.status === 204) {
        return undefined as unknown as TResponse
      }

      const contentType = response.headers.get('Content-Type') || ''
      if (contentType.includes('application/json')) {
        return (await response.json()) as TResponse
      }
      return (await response.text()) as unknown as TResponse
    } catch (err) {
      const isNetworkError = err instanceof TypeError
      if (!isNetworkError || attempt >= maxRetry) {
        throw err
      }
      attempt += 1
      await new Promise((r) => setTimeout(r, 200 * attempt))
    }
  }
}
