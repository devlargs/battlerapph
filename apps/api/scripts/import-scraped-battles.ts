/**
 * Imports scraped battle JSON files into MongoDB.
 * Run from api/: yarn import:battles
 *
 * Optional env:
 *   BATTLES_DIR — path to scraper/output/battles (default: ../scraper/output/battles)
 *   IMPORT_LOCATION_ID — location _id for new events (default: first location in DB)
 *   IMPORT_USER_ID — createdBy user _id (default: first superadmin)
 */
import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';
import mongoose from 'mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { BattleType, VerseStatus } from '../src/modules/battle/battle.enum';
import { PREFIXES } from '../src/constants/prefixes';

const DEFAULT_BATTLES_DIR = path.resolve(
  __dirname,
  '../../scraper/output/battles',
);
const UNSPECIFIED_EVENT_NAME = 'FlipTop (unspecified event)';

type ScrapedLine = {
  id: number;
  timestamp: number;
  roundNumber: number | null;
  speaker: string;
  text: string;
};

type ScrapedBattle = {
  battleName?: string;
  title?: string;
  leagueName?: string;
  eventName?: string | null;
  date?: string;
  youtubeId: string;
  slug?: string;
  artists?: string[];
  lines?: ScrapedLine[];
};

type ImportStats = {
  processed: number;
  inserted: number;
  skippedExisting: number;
  skippedInvalid: number;
  eventsCreated: number;
  emceesCreated: number;
  errors: number;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isPromoBattle(name: string, slug: string): boolean {
  const haystack = `${name} ${slug}`.toLowerCase();
  return /\b(tryout|tryouts|promo)\b/.test(haystack);
}

function battleTypeFromArtistCount(count: number): BattleType {
  switch (count) {
    case 2:
      return BattleType.ONE_VS_ONE;
    case 4:
      return BattleType.TWO_VS_TWO;
    case 6:
      return BattleType.THREE_VS_THREE;
    case 10:
      return BattleType.FIVE_VS_FIVE;
    case 5:
      return BattleType.ROYAL_RUMBLE;
    case 3:
    default:
      return BattleType.ONE_VS_ONE;
  }
}

function normalizeAlias(alias: string): string {
  return alias.trim();
}

async function main() {
  const uri = process.env.MONGO_CONNECTION_URI;
  if (!uri) {
    throw new Error('MONGO_CONNECTION_URI is not set');
  }

  const battlesDir = process.env.BATTLES_DIR ?? DEFAULT_BATTLES_DIR;
  if (!fs.existsSync(battlesDir)) {
    throw new Error(`Battles directory not found: ${battlesDir}`);
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db!;

  const leagues = db.collection('leagues');
  const locations = db.collection('locations');
  const users = db.collection('users');
  const events = db.collection('events');
  const emcees = db.collection('emcees');
  const battles = db.collection('battles');

  const league = await leagues.findOne({});
  if (!league) {
    throw new Error('No league found in database. Create a league before importing.');
  }

  const locationId =
    process.env.IMPORT_LOCATION_ID ??
    (await locations.findOne({}, { projection: { _id: 1 } }))?._id?.toString();
  if (!locationId) {
    throw new Error(
      'No location found. Create a location or set IMPORT_LOCATION_ID.',
    );
  }

  const createdBy =
    process.env.IMPORT_USER_ID ??
    (
      await users.findOne(
        { role: 'superadmin' },
        { projection: { _id: 1 }, sort: { createdAt: 1 } },
      )
    )?._id?.toString();
  if (!createdBy) {
    throw new Error(
      'No import user found. Run yarn seed:admin or set IMPORT_USER_ID.',
    );
  }

  const existingYoutubeIds = new Set(
    (
      await battles
        .find({ youtubeId: { $exists: true, $ne: null } })
        .project({ youtubeId: 1 })
        .toArray()
    ).map((doc) => doc.youtubeId as string),
  );

  const usedBattleNames = new Set(
    (await battles.find({}).project({ name: 1 }).toArray()).map((doc) =>
      (doc.name as string).trim().toLowerCase(),
    ),
  );

  const eventCache = new Map<string, string>();
  const emceeCache = new Map<string, string>();

  const stats: ImportStats = {
    processed: 0,
    inserted: 0,
    skippedExisting: 0,
    skippedInvalid: 0,
    eventsCreated: 0,
    emceesCreated: 0,
    errors: 0,
  };

  const files = fs
    .readdirSync(battlesDir)
    .filter((file) => file.endsWith('.json'))
    .sort();

  console.log(
    `Importing ${files.length} battles from ${battlesDir}\n` +
      `League: ${league._id} | Location: ${locationId} | User: ${createdBy}`,
  );

  async function getOrCreateEvent(
    eventName: string,
    eventDate?: string,
  ): Promise<string> {
    const cacheKey = eventName.toLowerCase();
    const cached = eventCache.get(cacheKey);
    if (cached) return cached;

    const existing = await events.findOne({
      name: { $regex: new RegExp(`^${escapeRegex(eventName)}$`, 'i') },
    });
    if (existing) {
      const id = existing._id.toString();
      eventCache.set(cacheKey, id);
      return id;
    }

    const now = new Date();
    const _id = generatePrefixedId(PREFIXES.event);
    await events.insertOne({
      _id: _id as unknown as mongoose.Types.ObjectId,
      name: eventName,
      slug: generateSlug(eventName),
      location: locationId,
      league: league._id.toString(),
      date: eventDate ? new Date(eventDate) : now,
      image: '',
      imageBlurHash: '',
      imageSource: '',
      createdBy,
      updatedBy: null,
      createdAt: now,
      updatedAt: now,
    });
    stats.eventsCreated += 1;
    eventCache.set(cacheKey, _id);
    return _id;
  }

  async function getOrCreateEmcee(alias: string): Promise<string> {
    const normalized = normalizeAlias(alias);
    const cacheKey = normalized.toLowerCase();
    const cached = emceeCache.get(cacheKey);
    if (cached) return cached;

    const existing = await emcees.findOne({
      alias: { $regex: new RegExp(`^${escapeRegex(normalized)}$`, 'i') },
    });
    if (existing) {
      const id = existing._id.toString();
      emceeCache.set(cacheKey, id);
      return id;
    }

    const now = new Date();
    const _id = generatePrefixedId(PREFIXES.emcee);
    await emcees.insertOne({
      _id: _id as unknown as mongoose.Types.ObjectId,
      alias: normalized,
      slug: generateSlug(normalized),
      accolades: [],
      otherAliases: [],
      image: '',
      imageBlurHash: '',
      imageSource: '',
      createdBy,
      updatedBy: null,
      createdAt: now,
      updatedAt: now,
    });
    stats.emceesCreated += 1;
    emceeCache.set(cacheKey, _id);
    return _id;
  }

  for (const file of files) {
    stats.processed += 1;

    try {
      const raw = fs.readFileSync(path.join(battlesDir, file), 'utf8');
      const scraped = JSON.parse(raw) as ScrapedBattle;

      if (!scraped.youtubeId) {
        stats.skippedInvalid += 1;
        console.warn(`[skip] ${file}: missing youtubeId`);
        continue;
      }

      if (existingYoutubeIds.has(scraped.youtubeId)) {
        stats.skippedExisting += 1;
        continue;
      }

      const artistNames = (scraped.artists ?? [])
        .map(normalizeAlias)
        .filter(Boolean);
      if (artistNames.length === 0) {
        stats.skippedInvalid += 1;
        console.warn(`[skip] ${file}: no artists`);
        continue;
      }

      let name = (scraped.battleName ?? scraped.title ?? scraped.youtubeId).trim();
      const slug = (scraped.slug ?? generateSlug(name)).trim();
      const nameKey = name.toLowerCase();
      if (usedBattleNames.has(nameKey)) {
        name = `${name} (${scraped.youtubeId})`;
      }
      usedBattleNames.add(name.toLowerCase());
      const eventName = scraped.eventName?.trim() || UNSPECIFIED_EVENT_NAME;
      const eventId = await getOrCreateEvent(eventName, scraped.date);
      const emceeIds = await Promise.all(
        artistNames.map((artist) => getOrCreateEmcee(artist)),
      );

      const promo = isPromoBattle(name, slug);
      const type = battleTypeFromArtistCount(artistNames.length);
      const verses = (scraped.lines ?? []).map((line) => ({
        ...line,
        uid: generatePrefixedId(PREFIXES.verseLine),
      }));
      const now = new Date();
      const battleId = generatePrefixedId(PREFIXES.battle);

      await battles.insertOne({
        _id: battleId as unknown as mongoose.Types.ObjectId,
        name,
        slug,
        type,
        promo,
        event: eventId,
        emcees: emceeIds,
        winners: promo ? [] : [],
        judging: [],
        youtubeVideoUrls: [
          `https://www.youtube.com/watch?v=${scraped.youtubeId}`,
        ],
        youtubeId: scraped.youtubeId,
        verses,
        youtubeViews: 0,
        youtubeLikes: 0,
        hashtags: [],
        verse: null,
        verseClean: null,
        status: verses.length > 0 ? VerseStatus.PUBLISHED : VerseStatus.EMPTY,
        image: '',
        imageBlurHash: '',
        createdBy,
        updatedBy: null,
        createdAt: now,
        updatedAt: now,
      });

      existingYoutubeIds.add(scraped.youtubeId);
      stats.inserted += 1;

      if (stats.inserted % 100 === 0) {
        console.log(`Inserted ${stats.inserted} battles...`);
      }
    } catch (error) {
      stats.errors += 1;
      console.error(`[error] ${file}:`, error);
    }
  }

  console.log('\nImport complete:');
  console.log(JSON.stringify(stats, null, 2));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
