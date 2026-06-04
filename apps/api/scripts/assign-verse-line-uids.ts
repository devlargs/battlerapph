/**
 * Assigns stable prefixed UIDs to every line in battles.verses (vln_<uuid>).
 * Keeps numeric `id` unchanged for verse group startLineId/endLineId.
 *
 * Run from api/: yarn assign:verse-uids
 * Dry run:     DRY_RUN=1 yarn assign:verse-uids
 */
import 'dotenv/config';
import { generatePrefixedId } from 'largs-utils';
import mongoose from 'mongoose';
import { PREFIXES } from '../src/constants/prefixes';

type VerseLineDoc = {
  id: number;
  uid?: string;
  timestamp: number;
  roundNumber?: number | null;
  speaker: string;
  text: string;
};

type MigrationStats = {
  battlesScanned: number;
  battlesUpdated: number;
  linesTotal: number;
  linesAssigned: number;
  linesAlreadyHadUid: number;
};

function isNonEmptyUid(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function assignUidsForVerses(verses: VerseLineDoc[]): {
  next: VerseLineDoc[];
  assigned: number;
  alreadyHadUid: number;
} {
  const used = new Set<string>();
  let assigned = 0;
  let alreadyHadUid = 0;

  const next = verses.map((line) => {
    if (isNonEmptyUid(line.uid)) {
      used.add(line.uid);
      alreadyHadUid += 1;
      return line;
    }

    let uid = generatePrefixedId(PREFIXES.verseLine);
    while (used.has(uid)) {
      uid = generatePrefixedId(PREFIXES.verseLine);
    }
    used.add(uid);
    assigned += 1;
    return { ...line, uid };
  });

  return { next, assigned, alreadyHadUid };
}

async function main() {
  const uri = process.env.MONGO_CONNECTION_URI;
  if (!uri) {
    throw new Error('MONGO_CONNECTION_URI is not set');
  }

  const dryRun = process.env.DRY_RUN === '1' || process.env.DRY_RUN === 'true';

  const stats: MigrationStats = {
    battlesScanned: 0,
    battlesUpdated: 0,
    linesTotal: 0,
    linesAssigned: 0,
    linesAlreadyHadUid: 0,
  };

  await mongoose.connect(uri);
  const battles = mongoose.connection.db!.collection('battles');

  const cursor = battles.find(
    { verses: { $exists: true, $type: 'array', $ne: [] } },
    { projection: { _id: 1, verses: 1 } },
  );

  for await (const battle of cursor) {
    const verses = battle.verses as VerseLineDoc[] | undefined;
    if (!Array.isArray(verses) || verses.length === 0) continue;

    stats.battlesScanned += 1;
    stats.linesTotal += verses.length;

    const { next, assigned, alreadyHadUid } = assignUidsForVerses(verses);
    stats.linesAssigned += assigned;
    stats.linesAlreadyHadUid += alreadyHadUid;

    if (assigned === 0) continue;

    stats.battlesUpdated += 1;

    if (dryRun) continue;

    await battles.updateOne(
      { _id: battle._id },
      { $set: { verses: next, updatedAt: new Date() } },
    );

    if (stats.battlesUpdated % 100 === 0) {
      console.log(`Updated ${stats.battlesUpdated} battles...`);
    }
  }

  console.log(dryRun ? '\nDry run complete:' : '\nMigration complete:');
  console.log(JSON.stringify(stats, null, 2));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
