/**
 * Full sync of MongoDB data into Meilisearch indexes.
 *
 * Indexes (per MEILISEARCH_ENVIRONMENT): {env}_emcees, {env}_lines, {env}_battles, {env}_events, {env}_leagues
 *
 * Requires: MONGO_CONNECTION_URI, MEILISEARCH_HOST, MEILISEARCH_MASTER_KEY, MEILISEARCH_ENVIRONMENT
 *
 * Run from api/:
 *   yarn sync:meilisearch
 *   yarn sync:meilisearch -- --dry-run
 *   yarn sync:meilisearch -- --indexes emcees,battles
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import {
  clearIndex,
  createMeiliHttp,
  ensureIndex,
  getMeiliConfig,
  INDEX_NAMES,
  type BattleRow,
  type EmceeRow,
  type EventRow,
  type IndexName,
  type EmceeLookup,
  type LeagueRow,
  mapBattleDoc,
  mapEmceeDoc,
  mapEventDoc,
  mapLeagueDoc,
  mapLineDocs,
  pushDocuments,
} from './lib/meilisearch-sync';

type SyncStats = Record<IndexName, number>;

function parseArgs(argv: string[]) {
  const indexesIdx = argv.indexOf('--indexes');
  const dryRun = argv.includes('--dry-run');
  const skipClear = argv.includes('--skip-clear');

  let indexes: IndexName[] = [...INDEX_NAMES];
  if (indexesIdx >= 0) {
    const raw = argv[indexesIdx + 1] ?? '';
    indexes = raw
      .split(',')
      .map((s) => s.trim() as IndexName)
      .filter((n) => INDEX_NAMES.includes(n));
    if (indexes.length === 0) {
      throw new Error(`Invalid --indexes. Use: ${INDEX_NAMES.join(', ')}`);
    }
  }

  return { dryRun, skipClear, indexes };
}

async function loadLookupMaps(db: mongoose.mongo.Db) {
  const [emcees, events, leagues] = await Promise.all([
    db
      .collection<EmceeRow>('emcees')
      .find({}, { projection: { _id: 1, alias: 1, imageSource: 1 } })
      .toArray(),
    db
      .collection<EventRow>('events')
      .find({}, { projection: { _id: 1, name: 1, league: 1 } })
      .toArray(),
    db
      .collection<LeagueRow>('leagues')
      .find({}, { projection: { _id: 1, name: 1 } })
      .toArray(),
  ]);

  const emceeById = new Map<string, EmceeLookup>(
    emcees.map((e) => [
      String(e._id),
      {
        alias: e.alias,
        imageSource: e.imageSource?.trim() || null,
      },
    ]),
  );
  const eventNameById = new Map(events.map((e) => [String(e._id), e.name]));
  const eventLeagueById = new Map(
    events.map((e) => [
      String(e._id),
      typeof e.league === 'string' ? e.league : '',
    ]),
  );
  const leagueNameById = new Map(leagues.map((l) => [String(l._id), l.name]));

  return { emceeById, eventNameById, eventLeagueById, leagueNameById };
}

async function syncEmcees(
  db: mongoose.mongo.Db,
  dryRun: boolean,
  skipClear: boolean,
  config: ReturnType<typeof getMeiliConfig>,
  http: ReturnType<typeof createMeiliHttp>,
): Promise<number> {
  const uid = await ensureIndex(http, config.environment, 'emcees');
  if (!skipClear) await clearIndex(http, uid, dryRun);

  const docs = await db.collection<EmceeRow>('emcees').find({}).toArray();
  const payload = docs.map(mapEmceeDoc);
  return pushDocuments(http, uid, payload, dryRun);
}

async function syncLeagues(
  db: mongoose.mongo.Db,
  dryRun: boolean,
  skipClear: boolean,
  config: ReturnType<typeof getMeiliConfig>,
  http: ReturnType<typeof createMeiliHttp>,
): Promise<number> {
  const uid = await ensureIndex(http, config.environment, 'leagues');
  if (!skipClear) await clearIndex(http, uid, dryRun);

  const docs = await db.collection<LeagueRow>('leagues').find({}).toArray();
  const payload = docs.map(mapLeagueDoc);
  return pushDocuments(http, uid, payload, dryRun);
}

async function syncEvents(
  db: mongoose.mongo.Db,
  dryRun: boolean,
  skipClear: boolean,
  config: ReturnType<typeof getMeiliConfig>,
  http: ReturnType<typeof createMeiliHttp>,
  leagueNameById: Map<string, string>,
): Promise<number> {
  const uid = await ensureIndex(http, config.environment, 'events');
  if (!skipClear) await clearIndex(http, uid, dryRun);

  const docs = await db.collection<EventRow>('events').find({}).toArray();
  const payload = docs.map((d) => mapEventDoc(d, leagueNameById));
  return pushDocuments(http, uid, payload, dryRun);
}

async function syncBattles(
  db: mongoose.mongo.Db,
  dryRun: boolean,
  skipClear: boolean,
  config: ReturnType<typeof getMeiliConfig>,
  http: ReturnType<typeof createMeiliHttp>,
  lookups: Awaited<ReturnType<typeof loadLookupMaps>>,
): Promise<number> {
  const uid = await ensureIndex(http, config.environment, 'battles');
  if (!skipClear) await clearIndex(http, uid, dryRun);

  const docs = await db.collection<BattleRow>('battles').find({}).toArray();
  const payload = docs.map((d) =>
    mapBattleDoc(
      d,
      lookups.emceeById,
      lookups.eventNameById,
      lookups.eventLeagueById,
      lookups.leagueNameById,
    ),
  );
  return pushDocuments(http, uid, payload, dryRun);
}

async function syncLines(
  db: mongoose.mongo.Db,
  dryRun: boolean,
  skipClear: boolean,
  config: ReturnType<typeof getMeiliConfig>,
  http: ReturnType<typeof createMeiliHttp>,
  lookups: Awaited<ReturnType<typeof loadLookupMaps>>,
): Promise<number> {
  const uid = await ensureIndex(http, config.environment, 'lines');
  if (!skipClear) await clearIndex(http, uid, dryRun);

  const cursor = db
    .collection<BattleRow>('battles')
    .find({ 'verses.0': { $exists: true } })
    .project({
      _id: 1,
      name: 1,
      slug: 1,
      event: 1,
      emcees: 1,
      verses: 1,
    });

  let total = 0;
  const batch: Record<string, unknown>[] = [];

  for await (const battle of cursor) {
    const row = battle as BattleRow;
    batch.push(
      ...mapLineDocs(
        row,
        lookups.emceeById,
        lookups.eventNameById,
        lookups.eventLeagueById,
      ),
    );

    if (batch.length >= 5000) {
      total += await pushDocuments(
        http,
        uid,
        batch.splice(0, batch.length),
        dryRun,
      );
    }
  }

  if (batch.length > 0) {
    total += await pushDocuments(http, uid, batch, dryRun);
  }

  return total;
}

async function main() {
  const { dryRun, skipClear, indexes } = parseArgs(process.argv.slice(2));
  const uri = process.env.MONGO_CONNECTION_URI;
  if (!uri) throw new Error('MONGO_CONNECTION_URI is not set');

  const config = getMeiliConfig();
  const http = createMeiliHttp(config);

  console.log(
    `Meilisearch sync → ${config.host} (env=${config.environment}, indexes=${indexes.join(', ')}, dryRun=${dryRun})`,
  );

  await mongoose.connect(uri);
  const db = mongoose.connection.db!;
  const lookups = await loadLookupMaps(db);

  const stats = {} as SyncStats;
  for (const name of INDEX_NAMES) {
    stats[name] = 0;
  }

  // Leagues/events before battles so lookups are warm (lookups already loaded)
  if (indexes.includes('emcees')) {
    console.log('Syncing emcees...');
    stats.emcees = await syncEmcees(db, dryRun, skipClear, config, http);
    console.log(`  emcees: ${stats.emcees} document(s)`);
  }

  if (indexes.includes('leagues')) {
    console.log('Syncing leagues...');
    stats.leagues = await syncLeagues(db, dryRun, skipClear, config, http);
    console.log(`  leagues: ${stats.leagues} document(s)`);
  }

  if (indexes.includes('events')) {
    console.log('Syncing events...');
    stats.events = await syncEvents(
      db,
      dryRun,
      skipClear,
      config,
      http,
      lookups.leagueNameById,
    );
    console.log(`  events: ${stats.events} document(s)`);
  }

  if (indexes.includes('battles')) {
    console.log('Syncing battles...');
    stats.battles = await syncBattles(
      db,
      dryRun,
      skipClear,
      config,
      http,
      lookups,
    );
    console.log(`  battles: ${stats.battles} document(s)`);
  }

  if (indexes.includes('lines')) {
    console.log('Syncing lines (from battle verses)...');
    stats.lines = await syncLines(
      db,
      dryRun,
      skipClear,
      config,
      http,
      lookups,
    );
    console.log(`  lines: ${stats.lines} document(s)`);
  }

  console.log('\nDone:', stats);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
