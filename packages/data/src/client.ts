import type { SupabaseClient } from '@supabase/supabase-js'

export class DataError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DataError'
  }
}

export type DataConfig = {
  getClient: () => SupabaseClient
}

let getConfiguredClient: (() => SupabaseClient) | null = null

export function configureData(config: DataConfig): void {
  getConfiguredClient = config.getClient
}

export function client(): SupabaseClient {
  if (!getConfiguredClient) {
    throw new DataError('The data layer is not configured. Call configureData() first.')
  }
  return getConfiguredClient()
}

export async function callRpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args)
  if (error) throw new DataError(error.message)
  return data as T
}
