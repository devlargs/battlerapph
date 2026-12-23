import type { LocationSummary } from '@battlerapph/data';

export const ALL_REGIONS = '__all__';

export function regionsOf(locations: LocationSummary[]): string[] {
  const regions = new Set<string>();
  for (const location of locations) if (location.region) regions.add(location.region);
  return Array.from(regions).sort();
}

export function filterByRegion(locations: LocationSummary[], region: string): LocationSummary[] {
  if (region === ALL_REGIONS) return locations;
  return locations.filter((location) => location.region === region);
}
