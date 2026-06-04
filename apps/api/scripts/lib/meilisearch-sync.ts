import axios, { type AxiosInstance } from 'axios';

export const INDEX_NAMES = [
  'emcees',
  'lines',
  'battles',
  'events',
  'leagues',
] as const;

export type IndexName = (typeof INDEX_NAMES)[number];

export const MEILI_BATCH_SIZE = 1000;

export type MeiliConfig = {
  host: string;
  apiKey: string;
  environment: string;
};

export type MeiliSettings = {
  searchableAttributes?: string[];
  displayedAttributes?: string[];
  filterableAttributes?: string[];
  sortableAttributes?: string[];
};

export function getMeiliConfig(): MeiliConfig {
  const host = process.env.MEILISEARCH_HOST?.replace(/\/$/, '');
  const apiKey = process.env.MEILISEARCH_MASTER_KEY;
  const environment = process.env.MEILISEARCH_ENVIRONMENT ?? 'development';

  if (!host) throw new Error('MEILISEARCH_HOST is not set');
  if (!apiKey) throw new Error('MEILISEARCH_MASTER_KEY is not set');

  return { host, apiKey, environment };
}

export function createMeiliHttp(config: MeiliConfig): AxiosInstance {
  return axios.create({
    baseURL: config.host,
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 120_000,
  });
}

export function indexUid(environment: string, name: IndexName): string {
  return `${environment}_${name}`;
}

const INDEX_SETTINGS: Record<IndexName, MeiliSettings> = {
  emcees: {
    searchableAttributes: [
      'alias',
      'firstName',
      'lastName',
      'otherAliases',
      'shortDescription',
      'longDescription',
    ],
    displayedAttributes: [
      '_id',
      'alias',
      'slug',
      'firstName',
      'lastName',
      'otherAliases',
      'shortDescription',
      'imageSource',
      'socials',
    ],
    filterableAttributes: ['slug'],
    sortableAttributes: ['alias', 'updatedAt'],
  },
  battles: {
    searchableAttributes: [
      'name',
      'slug',
      'verseClean',
      'hashtags',
      'emceeAliases',
      'youtubeId',
    ],
    displayedAttributes: [
      '_id',
      'name',
      'slug',
      'type',
      'promo',
      'youtubeId',
      'eventId',
      'eventName',
      'leagueId',
      'leagueName',
      'emceeIds',
      'emceeAliases',
      'emceeImageSources',
      'youtubeViews',
      'updatedAt',
    ],
    filterableAttributes: [
      'type',
      'promo',
      'eventId',
      'leagueId',
      'emceeIds',
    ],
    sortableAttributes: ['name', 'youtubeViews', 'updatedAt'],
  },
  lines: {
    searchableAttributes: ['text', 'speaker', 'battleName', 'emceeAliases'],
    displayedAttributes: [
      '_id',
      'battleId',
      'battleName',
      'battleSlug',
      'lineId',
      'lineUid',
      'speaker',
      'text',
      'roundNumber',
      'timestamp',
      'eventId',
      'leagueId',
    ],
    filterableAttributes: [
      'battleId',
      'speaker',
      'eventId',
      'leagueId',
      'roundNumber',
    ],
    sortableAttributes: ['timestamp', 'roundNumber'],
  },
  events: {
    searchableAttributes: ['name', 'slug'],
    displayedAttributes: [
      '_id',
      'name',
      'slug',
      'date',
      'leagueId',
      'leagueName',
      'locationId',
      'imageSource',
    ],
    filterableAttributes: ['leagueId', 'locationId', 'slug'],
    sortableAttributes: ['name', 'date', 'updatedAt'],
  },
  leagues: {
    searchableAttributes: ['name', 'about', 'slug'],
    displayedAttributes: ['_id', 'name', 'slug', 'about', 'imageSource'],
    filterableAttributes: ['slug'],
    sortableAttributes: ['name', 'updatedAt'],
  },
};

async function indexExists(http: AxiosInstance, uid: string): Promise<boolean> {
  try {
    await http.get(`/indexes/${uid}`);
    return true;
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response?.status === 404) return false;
    throw err;
  }
}

export async function ensureIndex(
  http: AxiosInstance,
  environment: string,
  name: IndexName,
): Promise<string> {
  const uid = indexUid(environment, name);
  if (!(await indexExists(http, uid))) {
    await http.post('/indexes', { uid, primaryKey: '_id' });
  }
  await http.patch(`/indexes/${uid}/settings`, INDEX_SETTINGS[name]);
  return uid;
}

export async function pushDocuments(
  http: AxiosInstance,
  uid: string,
  documents: Record<string, unknown>[],
  dryRun: boolean,
): Promise<number> {
  if (documents.length === 0) return 0;
  if (dryRun) return documents.length;

  for (let i = 0; i < documents.length; i += MEILI_BATCH_SIZE) {
    const chunk = documents.slice(i, i + MEILI_BATCH_SIZE);
    await http.post(`/indexes/${uid}/documents`, chunk);
  }
  return documents.length;
}

export async function clearIndex(
  http: AxiosInstance,
  uid: string,
  dryRun: boolean,
): Promise<void> {
  if (dryRun) return;
  await http.delete(`/indexes/${uid}/documents`);
}

export type EmceeSocialLinks = {
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  youtube: string | null;
  spotify: string | null;
};

export type EmceeRow = {
  _id: string;
  alias: string;
  slug?: string;
  firstName?: string;
  lastName?: string;
  otherAliases?: string[];
  shortDescription?: string;
  longDescription?: string;
  imageSource?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  spotify?: string;
  updatedAt?: Date;
};

function trimSocialLink(value?: string): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function mapEmceeSocials(doc: EmceeRow): EmceeSocialLinks {
  return {
    facebook: trimSocialLink(doc.facebook),
    instagram: trimSocialLink(doc.instagram),
    twitter: trimSocialLink(doc.twitter),
    youtube: trimSocialLink(doc.youtube),
    spotify: trimSocialLink(doc.spotify),
  };
}

export type LeagueRow = {
  _id: string;
  name: string;
  slug?: string;
  about?: string;
  imageSource?: string;
  updatedAt?: Date;
};

export type EventRow = {
  _id: string;
  name: string;
  slug?: string;
  date?: Date;
  league?: string;
  location?: string;
  imageSource?: string;
  updatedAt?: Date;
};

export type BattleRow = {
  _id: string;
  name: string;
  slug?: string;
  type?: string;
  promo?: boolean;
  event?: string;
  emcees?: string[];
  youtubeId?: string;
  youtubeViews?: number;
  hashtags?: string[];
  verseClean?: string;
  verses?: Array<{
    id: number;
    uid?: string;
    timestamp: number;
    roundNumber?: number | null;
    speaker: string;
    text: string;
  }>;
  updatedAt?: Date;
};

export function mapEmceeDoc(doc: EmceeRow) {
  return {
    _id: doc._id,
    alias: doc.alias,
    slug: doc.slug ?? null,
    firstName: doc.firstName ?? null,
    lastName: doc.lastName ?? null,
    otherAliases: doc.otherAliases ?? [],
    shortDescription: doc.shortDescription ?? null,
    longDescription: doc.longDescription ?? null,
    imageSource: doc.imageSource ?? null,
    socials: mapEmceeSocials(doc),
    updatedAt: doc.updatedAt?.toISOString() ?? null,
  };
}

export function mapLeagueDoc(doc: LeagueRow) {
  return {
    _id: doc._id,
    name: doc.name,
    slug: doc.slug ?? null,
    about: doc.about ?? null,
    imageSource: doc.imageSource ?? null,
    updatedAt: doc.updatedAt?.toISOString() ?? null,
  };
}

export function mapEventDoc(
  doc: EventRow,
  leagueNameById: Map<string, string>,
) {
  const leagueId =
    typeof doc.league === 'string' ? doc.league : doc.league ?? null;
  return {
    _id: doc._id,
    name: doc.name,
    slug: doc.slug ?? null,
    date: doc.date?.toISOString() ?? null,
    leagueId,
    leagueName: leagueId ? (leagueNameById.get(leagueId) ?? null) : null,
    locationId:
      typeof doc.location === 'string' ? doc.location : doc.location ?? null,
    imageSource: doc.imageSource ?? null,
    updatedAt: doc.updatedAt?.toISOString() ?? null,
  };
}

export type EmceeLookup = {
  alias: string;
  imageSource: string | null;
};

export function mapBattleDoc(
  doc: BattleRow,
  emceeById: Map<string, EmceeLookup>,
  eventNameById: Map<string, string>,
  eventLeagueById: Map<string, string>,
  leagueNameById: Map<string, string>,
) {
  const emceeIds = doc.emcees ?? [];
  const emceeAliases = emceeIds
    .map((id) => emceeById.get(id)?.alias)
    .filter((a): a is string => !!a);
  const emceeImageSources = emceeIds.map(
    (id) => emceeById.get(id)?.imageSource ?? null,
  );
  const eventId = typeof doc.event === 'string' ? doc.event : null;
  const leagueId = eventId ? (eventLeagueById.get(eventId) ?? null) : null;

  return {
    _id: doc._id,
    name: doc.name,
    slug: doc.slug ?? null,
    type: doc.type ?? null,
    promo: doc.promo ?? false,
    youtubeId: doc.youtubeId ?? null,
    youtubeViews: doc.youtubeViews ?? 0,
    hashtags: doc.hashtags ?? [],
    verseClean: doc.verseClean ?? null,
    eventId,
    eventName: eventId ? (eventNameById.get(eventId) ?? null) : null,
    leagueId,
    leagueName: leagueId ? (leagueNameById.get(leagueId) ?? null) : null,
    emceeIds,
    emceeAliases,
    emceeImageSources,
    updatedAt: doc.updatedAt?.toISOString() ?? null,
  };
}

export function mapLineDocs(
  battle: BattleRow,
  emceeById: Map<string, EmceeLookup>,
  eventNameById: Map<string, string>,
  eventLeagueById: Map<string, string>,
) {
  const verses = battle.verses ?? [];
  if (verses.length === 0) return [];

  const eventId = typeof battle.event === 'string' ? battle.event : null;
  const leagueId = eventId ? (eventLeagueById.get(eventId) ?? null) : null;
  const emceeAliases = (battle.emcees ?? [])
    .map((id) => emceeById.get(id)?.alias)
    .filter((a): a is string => !!a);

  return verses.map((line) => {
    const lineKey = line.uid ?? String(line.id);
    return {
      _id: `${battle._id}_${lineKey}`,
      battleId: battle._id,
      battleName: battle.name,
      battleSlug: battle.slug ?? null,
      lineId: line.id,
      lineUid: line.uid ?? null,
      speaker: line.speaker,
      text: line.text,
      roundNumber: line.roundNumber ?? null,
      timestamp: line.timestamp,
      eventId,
      leagueId,
      emceeAliases,
    };
  });
}
