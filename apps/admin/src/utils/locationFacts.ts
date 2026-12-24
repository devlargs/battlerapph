import type { Location } from '@/api/locations';

type LocationFactsInput = Pick<
  Location,
  | 'name'
  | 'region'
  | 'province'
  | 'address'
  | 'email'
  | 'phone'
  | 'image'
  | 'imageSource'
  | 'googleEmbedUrl'
>;

const NOT_RECORDED = 'Not recorded';

export function locationFactsSummary(location: LocationFactsInput): string {
  const rows: Array<[string, string]> = [
    ['Venue name', location.name],
    ['Region', location.region || NOT_RECORDED],
    ['Province', location.province || NOT_RECORDED],
    ['Address', location.address || NOT_RECORDED],
    ['Email', location.email || NOT_RECORDED],
    ['Phone', location.phone || NOT_RECORDED],
    ['Picture', location.image || location.imageSource ? 'Yes' : 'No picture'],
    ['Map', location.googleEmbedUrl ? 'Yes' : 'No map'],
  ];
  return rows.map(([label, value]) => `${label}: ${value}`).join('\n');
}
