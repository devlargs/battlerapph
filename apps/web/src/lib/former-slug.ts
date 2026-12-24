type Addressable = { _id: string; slug?: string | null }

export function formerSlugRedirect(handle: string, record: Addressable) {
  if (!record.slug || handle === record.slug) {
    return null
  }
  return record.slug
}
