/**
 * Decides which of the details Claude found for an emcee are saved: certain
 * enough, with a source, well formed, and only where the emcee has nothing yet.
 */

export const GENERATED_FIELDS = [
  'firstName',
  'lastName',
  'shortDescription',
  'longDescription',
  'facebook',
  'instagram',
  'spotify',
  'twitter',
  'youtube',
] as const;

export type GeneratedField = (typeof GENERATED_FIELDS)[number];

export const GENERATED_FIELD_LABELS: Record<GeneratedField, string> = {
  firstName: 'First Name',
  lastName: 'Last Name',
  shortDescription: 'Short Description',
  longDescription: 'Long Description',
  facebook: 'Facebook',
  instagram: 'Instagram',
  spotify: 'Spotify',
  twitter: 'Twitter',
  youtube: 'YouTube',
};

/** In percent. */
export const MIN_CONFIDENCE = 95;

export interface GeneratedDetail {
  value: string | null;
  confidence: number;
  source: string | null;
}

export type GeneratedDetails = Partial<Record<GeneratedField, GeneratedDetail>>;
export type EmceeDetails = Record<GeneratedField, string | null>;

const MAX_LENGTH: Partial<Record<GeneratedField, number>> = {
  firstName: 100,
  lastName: 100,
  shortDescription: 1000,
  longDescription: 10_000,
};

/** The import stored "N/A" for names nobody knew, so it counts as blank. */
const isBlank = (value: string | null | undefined) =>
  !value?.trim() || /^n\/?a$/i.test(value.trim());

export const blankFields = (emcee: EmceeDetails): GeneratedField[] =>
  GENERATED_FIELDS.filter((field) => isBlank(emcee[field]));

function parseWebUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());
    return /^https?:$/.test(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

const NOT_FACEBOOK_PROFILES =
  /^(events|groups|hashtag|help|login|media|photo|photo\.php|photos|permalink\.php|plugins|posts|reel|search|share|sharer|sharer\.php|story\.php|video|videos|watch)$/i;
const NOT_INSTAGRAM_PROFILES = /^(accounts|explore|p|popular|reel|reels|stories|tv)$/i;
const NOT_TWITTER_PROFILES = /^(explore|hashtag|home|i|intent|login|search|share)$/i;

const NOT_YOUTUBE_CHANNELS =
  /^(@|account|c|channel|embed|feed|gaming|hashtag|live|playlist|results|shorts|user|watch)$/i;

const singleName = (path: string[], notProfiles: RegExp) =>
  path.length === 1 && !notProfiles.test(path[0]) ? path[0] : null;

/** The profile's address without tracking or sub-pages, or null when it is not a profile. */
export function profileUrl(field: GeneratedField, value: string): string | null {
  const url = parseWebUrl(value);
  if (!url) {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m|web|mobile)\./, '');
  const path = url.pathname.split('/').filter(Boolean);

  if (field === 'facebook' && (host === 'facebook.com' || host === 'fb.com')) {
    const id = url.searchParams.get('id');
    if (path[0] === 'profile.php') {
      return id && /^\d+$/.test(id) ? `https://www.facebook.com/profile.php?id=${id}` : null;
    }
    if ((path[0] === 'people' || path[0] === 'pages') && path.length === 3) {
      return `https://www.facebook.com/${path.join('/')}`;
    }
    const name = singleName(path, NOT_FACEBOOK_PROFILES);
    return name && `https://www.facebook.com/${name}`;
  }
  if (field === 'instagram' && host === 'instagram.com') {
    const name = singleName(path, NOT_INSTAGRAM_PROFILES);
    return name && `https://www.instagram.com/${name}`;
  }
  if (field === 'twitter' && (host === 'twitter.com' || host === 'x.com')) {
    const name = singleName(path, NOT_TWITTER_PROFILES);
    return name && `https://x.com/${name}`;
  }
  if (field === 'spotify' && host === 'open.spotify.com') {
    const [kind, id, ...rest] = path[0]?.startsWith('intl-') ? path.slice(1) : path;
    return kind === 'artist' && id && rest.length === 0
      ? `https://open.spotify.com/artist/${id}`
      : null;
  }
  if (field === 'youtube' && host === 'youtube.com') {
    if (/^(channel|c|user)$/.test(path[0] ?? '') && path[1]) {
      return `https://www.youtube.com/${path[0]}/${path[1]}`;
    }
    // A handle may be followed by one of its tabs; an old custom address stands alone.
    const name = singleName(
      path[0]?.startsWith('@') ? path.slice(0, 1) : path,
      NOT_YOUTUBE_CHANNELS
    );
    return name && `https://www.youtube.com/${name}`;
  }
  return null;
}

/** The found details to save: only those that pass every rule and fill a blank. */
export function acceptDetails(
  found: GeneratedDetails,
  emcee: EmceeDetails
): Partial<Record<GeneratedField, string>> {
  const accepted: Partial<Record<GeneratedField, string>> = {};
  for (const field of blankFields(emcee)) {
    const detail = found[field];
    if (
      !detail ||
      typeof detail.value !== 'string' ||
      isBlank(detail.value) ||
      !(detail.confidence >= MIN_CONFIDENCE) ||
      !parseWebUrl(detail.source ?? '')
    ) {
      continue;
    }
    const maxLength = MAX_LENGTH[field];
    const value = maxLength ? detail.value.trim() : profileUrl(field, detail.value);
    if (value && value.length <= (maxLength ?? 500)) {
      accepted[field] = value;
    }
  }
  return accepted;
}
