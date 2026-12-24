import { client, DataError } from '../client'

export const SUGGESTIONS_BUCKET = 'suggestions'

const SIGNED_URL_SECONDS = 60 * 60

export async function suggestedPictureUrl(content: string): Promise<string> {
  if (/^https:\/\//i.test(content)) return content
  const { data, error } = await (await client()).storage
    .from(SUGGESTIONS_BUCKET)
    .createSignedUrl(content, SIGNED_URL_SECONDS)
  if (error) throw new DataError(error.message)
  return data.signedUrl
}
