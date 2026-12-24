import { isGoogleMapsLink, isMapEmbedUrl } from '@battlerapph/utils';

export const validateMapEmbedUrl = (value: string | undefined | null) => {
  if (!value || isMapEmbedUrl(value)) {
    return undefined;
  }
  return isGoogleMapsLink(value)
    ? 'This is a share link, which cannot be shown as a map. Put it in the Google Maps link field.'
    : 'Must start with https://www.google.com/maps/embed?';
};

export const validateMapsLink = (value: string | undefined | null) =>
  !value || isGoogleMapsLink(value) ? undefined : 'Must be a Google Maps link';
