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

const UNIQUE_VIOLATION = '23505'

export const USERNAME_TAKEN = 'That username is taken.'

async function requireOwnId(): Promise<string> {
  const { data } = await (await client()).auth.getSession()
  const userId = data.session?.user.id
  if (!userId) throw new DataError('Sign in to save this setting')
  return userId
}

type OwnProfileChange = Partial<Pick<ProfileRow, 'hide_results' | 'show_feedback' | 'username' | 'image'>>

async function updateOwnProfile(change: OwnProfileChange): Promise<void> {
  const userId = await requireOwnId()
  const { error } = await (await client()).from('profiles').update(change).eq('id', userId)

  if (error?.code === UNIQUE_VIOLATION && change.username !== undefined) throw new DataError(USERNAME_TAKEN)
  if (error) throw new DataError(error.message)
}

export function updateHideResults(value: boolean): Promise<void> {
  return updateOwnProfile({ hide_results: value })
}

export function updateShowFeedback(value: boolean): Promise<void> {
  return updateOwnProfile({ show_feedback: value })
}

export function updateUsername(username: string): Promise<void> {
  return updateOwnProfile({ username })
}

const AVATARS_BUCKET = 'avatars'
const PICTURE_EXTENSIONS: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }

async function ownPicturePaths(userId: string): Promise<string[]> {
  const { data, error } = await (await client()).storage.from(AVATARS_BUCKET).list(userId)
  if (error) throw new DataError(error.message)
  return data.map((file) => `${userId}/${file.name}`)
}

async function removePictureFiles(paths: string[]): Promise<void> {
  if (paths.length === 0) return
  const { error } = await (await client()).storage.from(AVATARS_BUCKET).remove(paths)
  if (error) throw new DataError(error.message)
}

export async function uploadProfilePicture(picture: Blob & { readonly type: string }): Promise<string> {
  const extension = PICTURE_EXTENSIONS[picture.type]
  if (!extension) throw new DataError('The picture must be a webp, jpeg or png file.')

  const userId = await requireOwnId()
  const previousPaths = await ownPicturePaths(userId)
  const path = `${userId}/${Date.now()}.${extension}`
  const bucket = (await client()).storage.from(AVATARS_BUCKET)
  const { error } = await bucket.upload(path, picture, { contentType: picture.type, cacheControl: '31536000' })
  if (error) throw new DataError(error.message)

  const image = bucket.getPublicUrl(path).data.publicUrl
  try {
    await updateOwnProfile({ image })
  } catch (failure) {
    await removePictureFiles([path]).catch(() => undefined)
    throw failure
  }
  await removePictureFiles(previousPaths).catch(() => undefined)
  return image
}

export async function removeProfilePicture(): Promise<void> {
  const userId = await requireOwnId()
  await removePictureFiles(await ownPicturePaths(userId))
  await updateOwnProfile({ image: null })
}
