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

const PB_PARAM = /[?&]pb=([^&#]*)/;
const PB_TOKEN = /^\d+([a-zA-Z])(.*)$/;

function isWellFormedPb(pb: string): boolean {
  const tokens = pb.split('!');
  if (tokens.shift() !== '' || tokens.length === 0) return false;
  const open: number[] = [];
  for (const token of tokens) {
    const match = PB_TOKEN.exec(token);
    if (!match) return false;
    for (let i = 0; i < open.length; i++) open[i] -= 1;
    if (match[1] === 'm') {
      if (!/^\d+$/.test(match[2])) return false;
      const count = Number(match[2]);
      if (open.some((left) => count > left)) return false;
      while (open.length && open[open.length - 1] === 0) open.pop();
      if (count > 0) open.push(count);
    } else {
      while (open.length && open[open.length - 1] === 0) open.pop();
    }
  }
  return open.length === 0;
}

function hasEmbedPrefix(url: string | null | undefined): url is string {
  return EMBED_PREFIX.test(url ?? '');
}

export function isMapEmbedUrl(url: string | null | undefined): url is string {
  if (!hasEmbedPrefix(url)) return false;
  const pb = PB_PARAM.exec(url);
  return !pb || isWellFormedPb(pb[1]);
}

export function isGoogleMapsLink(url: string | null | undefined): url is string {
  return LINK_PREFIX.test(url ?? '') && !hasEmbedPrefix(url);
}

function pinnedDegrees(value: number): number | null {
  const scaled = value * 10 ** PIN_DECIMALS;
  if (Math.abs(scaled - Math.round(scaled)) > FLOAT_NOISE) return null;
  return Number(value.toFixed(PIN_DECIMALS));
}

export function mapEmbedPlace(url: string | null | undefined): MapEmbedPlace {
  if (!hasEmbedPrefix(url)) return { placeUrl: null, coordinates: null };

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
