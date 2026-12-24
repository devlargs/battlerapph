const EMBED_PREFIX = /^https:\/\/www\.google\.com\/maps\/embed\?/;
const LINK_PREFIX =
  /^https:\/\/(?:maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.google\.com\/|(?:www\.)?google\.com\/maps(?:[/?]|$))/;
const PIN_DECIMALS = 7;
const FLOAT_NOISE = 1e-4;

export type MapCoordinates = { latitude: number; longitude: number };

export type MapEmbedPlace = {
  placeUrl: string | null;
  coordinates: MapCoordinates | null;
};

export function isMapEmbedUrl(url: string | null | undefined): url is string {
  return EMBED_PREFIX.test(url ?? '');
}

export function isGoogleMapsLink(url: string | null | undefined): url is string {
  return LINK_PREFIX.test(url ?? '') && !isMapEmbedUrl(url);
}

function pinnedDegrees(value: number): number | null {
  const scaled = value * 10 ** PIN_DECIMALS;
  if (Math.abs(scaled - Math.round(scaled)) > FLOAT_NOISE) return null;
  return Number(value.toFixed(PIN_DECIMALS));
}

export function mapEmbedPlace(url: string | null | undefined): MapEmbedPlace {
  if (!isMapEmbedUrl(url)) return { placeUrl: null, coordinates: null };

  const centre = url.match(/!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/);
  const placeId = url.match(/!1s0x[0-9a-f]+(?::|%3A)(0x[0-9a-f]+)/i);
  const longitude = centre ? pinnedDegrees(Number(centre[1])) : null;
  const latitude = centre ? pinnedDegrees(Number(centre[2])) : null;
  const coordinates = latitude !== null && longitude !== null ? { latitude, longitude } : null;

  if (placeId) {
    return { placeUrl: `https://www.google.com/maps?cid=${BigInt(placeId[1])}`, coordinates };
  }
  return {
    placeUrl: centre
      ? `https://www.google.com/maps/search/?api=1&query=${centre[2]},${centre[1]}`
      : null,
    coordinates,
  };
}
