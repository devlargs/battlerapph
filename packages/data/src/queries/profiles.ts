import { DataError, client } from '../client'

type ProfileRow = {
  id: string
  email: string
  username: string
  first_name: string | null
  last_name: string | null
  image: string | null
  image_blur_hash: string | null
  role: string
  signed_in_via: string
  hide_results: boolean | null
}

export type SignedInUser = {
  _id: string
  firstName: string
  lastName: string
  emailAddress: string
  username?: string | null
  image?: string | null
  imageBlurHash?: string | null
  role: string
  signedInVia: string
  hideResults: boolean
}

export async function fetchOwnProfile(userId: string): Promise<SignedInUser | null> {
  const { data, error } = await client()
    .from('profiles')
    .select('id, email, username, first_name, last_name, image, image_blur_hash, role, signed_in_via, hide_results')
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
    imageBlurHash: data.image_blur_hash,
    role: data.role,
    signedInVia: data.signed_in_via,
    hideResults: data.hide_results === true,
  }
}

export async function updateHideResults(value: boolean): Promise<void> {
  const supabase = client()
  const { data: sessionData } = await supabase.auth.getSession()
  const userId = sessionData.session?.user.id
  if (!userId) throw new DataError('Sign in to save this setting')

  const { error } = await supabase
    .from('profiles')
    .update({ hide_results: value })
    .eq('id', userId)

  if (error) throw new DataError(error.message)
}
