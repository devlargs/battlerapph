import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2'

import { RequestError } from './http.ts'

const FAILED = 'The profile picture could not be deleted, so the account was kept. Please try again.'

// Run before deleting an auth user: storage files do not follow the account.
export async function deleteAvatars(service: SupabaseClient, userId: string): Promise<void> {
  const bucket = service.storage.from('avatars')
  const { data: files, error } = await bucket.list(userId)
  if (error) throw new RequestError(FAILED, 502)
  if (files.length === 0) return
  const { error: removeError } = await bucket.remove(files.map((file) => `${userId}/${file.name}`))
  if (removeError) throw new RequestError(FAILED, 502)
}
