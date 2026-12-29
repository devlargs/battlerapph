import { DataError, client } from '../client'

type ProfileRow = {
  id: string
  email: string
  username: string
  first_name: string | null
  last_name: string | null
  image: string | null
  role: string
  signed_in_via: string
  hide_results: boolean | null
  show_feedback: boolean | null
}

export type SignedInUser = {
  _id: string
  firstName: string
  lastName: string
  emailAddress: string
  username?: string | null
  image?: string | null
  role: string
  signedInVia: string
  hideResults: boolean
  showFeedback: boolean
}

export async function fetchOwnProfile(userId: string): Promise<SignedInUser | null> {
  const { data, error } = await (await client())
    .from('profiles')
    .select('id, email, username, first_name, last_name, image, role, signed_in_via, hide_results, show_feedback')
    .eq('id', userId)
    .maybeSingle<ProfileRow>()

  if (error) throw new DataError(error.message)
  if (!data) return null

  return {
    _id: data.id,
    firstName: data.first_name ?? '',
    lastName: data.last_name ?? '',
    emailAddress: data.email,
    username: data.username,
    image: data.image,
    role: data.role,
    signedInVia: data.signed_in_via,
    hideResults: data.hide_results === true,
    showFeedback: data.show_feedback === true,
  }
}

async function updateOwnSetting(setting: { hide_results: boolean } | { show_feedback: boolean }): Promise<void> {
  const supabase = await client()
  const { data: sessionData } = await supabase.auth.getSession()
  const userId = sessionData.session?.user.id
  if (!userId) throw new DataError('Sign in to save this setting')

  const { error } = await supabase
    .from('profiles')
    .update(setting)
    .eq('id', userId)

  if (error) throw new DataError(error.message)
}

export function updateHideResults(value: boolean): Promise<void> {
  return updateOwnSetting({ hide_results: value })
}

export function updateShowFeedback(value: boolean): Promise<void> {
  return updateOwnSetting({ show_feedback: value })
}
