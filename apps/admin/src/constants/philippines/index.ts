import { PROVINCES } from './province';
import { REGIONS } from './regions';

export { CITIES, type City } from './cities';
export { PROVINCES } from './province';
export { REGIONS } from './regions';

export interface Province {
  id: string;
  name: string;
  region: string;
}

/** Every province, sorted by name (what the API's `provinces` query returned). */
export const PROVINCE_LIST: Province[] = Object.values(PROVINCES).sort((a, b) =>
  a.name.localeCompare(b.name)
);

/** The region label stored on a location, e.g. "National Capital Region". */
export function regionLabelForProvince(province: string | null | undefined): string {
  const regionId = province ? PROVINCES[province]?.region : undefined;
  if (!regionId) {
    return '';
  }
  const region =
    REGIONS[regionId] ?? Object.values(REGIONS).find((candidate) => candidate.id === regionId);
  return region?.label ?? '';
}

/** The region id stored on an emcee hometown, e.g. "NCR". */
export function regionIdForProvince(province: string): string {
  const data = PROVINCES[province];
  if (!data) {
    throw new Error(`Invalid province: ${province}`);
  }
  return data.region;
}
