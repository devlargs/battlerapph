import { isGoogleMapsLink, isMapEmbedUrl } from '@battlerapph/utils';

/** Admins type "N/A" for a venue that is not on Google Maps: it means no map. */
export const mapAddressOrEmpty = (value: string | undefined | null) =>
  /^\s*n\/a\s*$/i.test(value ?? '') ? '' : (value ?? '');

export const validateMapEmbedUrl = (value: string | undefined | null) => {
  if (!mapAddressOrEmpty(value) || isMapEmbedUrl(value)) {
    return undefined;
  }
  return isGoogleMapsLink(value)
    ? 'This is a share link, which cannot be shown as a map. Put it in the Google Maps link field.'
    : 'Must start with https://www.google.com/maps/embed?';
};

export const validateMapsLink = (value: string | undefined | null) =>
  !mapAddressOrEmpty(value) || isGoogleMapsLink(value) ? undefined : 'Must be a Google Maps link';
