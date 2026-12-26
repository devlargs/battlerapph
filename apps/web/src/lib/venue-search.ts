import type { LocationListItem } from '@battlerapph/data'

type Searchable = Pick<LocationListItem, 'name' | 'region' | 'province' | 'address'>

function fold(text: string): string {
  return text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
}

function regionInitials(region: string): string {
  const words = region.split(/\s+/).filter(Boolean)
  return words.length >= 3 ? words.map((word) => word[0]).join('') : ''
}

function searchableText({ name, region, province, address }: Searchable): string {
  const facts = [name, region, regionInitials(region ?? ''), province, address]
  return fold(facts.filter(Boolean).join(' '))
}

export function searchVenues<T extends Searchable>(venues: T[], query: string): T[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return venues
  return venues.filter((venue) => {
    const text = searchableText(venue)
    return words.every((word) => text.includes(word))
  })
}
