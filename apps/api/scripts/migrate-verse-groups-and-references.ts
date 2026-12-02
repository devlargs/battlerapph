/**
 * Migrates embedded battles.verseGroups and battles.references into
 * verse_groups and verse_references collections, then unsets embedded fields.
 *
 * Run from api/: yarn migrate:verse-groups-references
 * Dry run:     DRY_RUN=1 yarn migrate:verse-groups-references
 */
import 'dotenv/config';
import mongoose from 'mongoose';

type VerseLineDoc = {
  id: number;
  uid?: string;
};

type EmbeddedVerseGroup = {
  id: string;
  roundNumber: number;
  speaker: string;
  startLineId: number;
  endLineId: number;
  label?: string | null;
  explanation?: string | null;
  techniques?: string[] | null;
};

type EmbeddedReference = {
  id: string;
  scope: string;
  kind: string;
  lineId?: number | null;
  verseGroupId?: string | null;
  start?: number | null;
  end?: number | null;
  targetLineId?: number | null;
  targetVerseGroupId?: string | null;
  targetEmceeId?: string | null;
  targetLeagueId?: string | null;
  targetBattleId?: string | null;
  targetEventId?: string | null;
  externalLabel?: string | null;
  externalUrl?: string | null;
};

type BattleDoc = {
  _id: string;
  verses?: VerseLineDoc[] | null;
  verseGroups?: EmbeddedVerseGroup[] | null;
  references?: EmbeddedReference[] | null;
  createdBy?: string;
  updatedBy?: string;
};

type MigrationStats = {
  battlesScanned: number;
  battlesWithEmbeddedGroups: number;
  battlesWithEmbeddedReferences: number;
  groupsMigrated: number;
  referencesMigrated: number;
  battlesCleaned: number;
};

function lineUidById(verses: VerseLineDoc[] | null | undefined): Map<number, string> {
  const map = new Map<number, string>();
  for (const line of verses ?? []) {
    if (line.uid?.trim()) {
      map.set(line.id, line.uid.trim());
    }
  }
  return map;
}

async function main() {
  const uri = process.env.MONGO_CONNECTION_URI;
  if (!uri) {
    throw new Error('MONGO_CONNECTION_URI is not set');
  }

  const dryRun = process.env.DRY_RUN === '1' || process.env.DRY_RUN === 'true';

  const stats: MigrationStats = {
    battlesScanned: 0,
    battlesWithEmbeddedGroups: 0,
    battlesWithEmbeddedReferences: 0,
    groupsMigrated: 0,
    referencesMigrated: 0,
    battlesCleaned: 0,
  };

  await mongoose.connect(uri);
  const db = mongoose.connection.db!;
  const battles = db.collection<BattleDoc>('battles');
  const verseGroups = db.collection('verse_groups');
  const verseReferences = db.collection('verse_references');

  const cursor = battles.find(
    {
      $or: [
        { verseGroups: { $exists: true, $ne: null, $not: { $size: 0 } } },
        { references: { $exists: true, $ne: null, $not: { $size: 0 } } },
      ],
    },
    {
      projection: {
        _id: 1,
        verses: 1,
        verseGroups: 1,
        references: 1,
        createdBy: 1,
        updatedBy: 1,
      },
    },
  );

  for await (const battle of cursor) {
    stats.battlesScanned += 1;
    const uidMap = lineUidById(battle.verses);
    const updatedBy = battle.updatedBy ?? battle.createdBy ?? 'migration';
    const embeddedGroups = battle.verseGroups ?? [];
    const embeddedReferences = battle.references ?? [];

    if (embeddedGroups.length > 0) {
      stats.battlesWithEmbeddedGroups += 1;
    }

    if (embeddedReferences.length > 0) {
      stats.battlesWithEmbeddedReferences += 1;
    }

    if (embeddedGroups.length === 0 && embeddedReferences.length === 0) {
      continue;
    }

    if (!dryRun) {
      if (embeddedGroups.length > 0) {
        await verseGroups.bulkWrite(
          embeddedGroups.map((group) => ({
            updateOne: {
              filter: { _id: group.id },
              update: {
                $set: {
                  _id: group.id,
                  battleId: battle._id,
                  roundNumber: group.roundNumber,
                  speaker: group.speaker,
                  startLineId: group.startLineId,
                  endLineId: group.endLineId,
                  startLineUid: uidMap.get(group.startLineId) ?? null,
                  endLineUid: uidMap.get(group.endLineId) ?? null,
                  label: group.label ?? null,
                  explanation: group.explanation ?? null,
                  techniques: (group.techniques ?? []).filter(Boolean),
                  updatedBy,
                },
                $setOnInsert: { createdBy: updatedBy },
              },
              upsert: true,
            },
          })) as unknown as mongoose.mongo.AnyBulkWriteOperation[],
        );
        stats.groupsMigrated += embeddedGroups.length;
      }

      if (embeddedReferences.length > 0) {
        await verseReferences.bulkWrite(
          embeddedReferences.map((reference) => ({
            updateOne: {
              filter: { _id: reference.id },
              update: {
                $set: {
                  _id: reference.id,
                  sourceBattleId: battle._id,
                  scope: reference.scope,
                  kind: reference.kind,
                  lineId: reference.lineId ?? null,
                  lineUid:
                    reference.lineId != null
                      ? (uidMap.get(reference.lineId) ?? null)
                      : null,
                  verseGroupId: reference.verseGroupId ?? null,
                  start: reference.start ?? null,
                  end: reference.end ?? null,
                  targetLineId: reference.targetLineId ?? null,
                  targetLineUid:
                    reference.targetLineId != null
                      ? (uidMap.get(reference.targetLineId) ?? null)
                      : null,
                  targetVerseGroupId: reference.targetVerseGroupId ?? null,
                  targetEmceeId: reference.targetEmceeId ?? null,
                  targetLeagueId: reference.targetLeagueId ?? null,
                  targetBattleId: reference.targetBattleId ?? null,
                  targetEventId: reference.targetEventId ?? null,
                  externalLabel: reference.externalLabel ?? null,
                  externalUrl: reference.externalUrl ?? null,
                  updatedBy,
                },
                $setOnInsert: { createdBy: updatedBy },
              },
              upsert: true,
            },
          })) as unknown as mongoose.mongo.AnyBulkWriteOperation[],
        );
        stats.referencesMigrated += embeddedReferences.length;
      }

      await battles.updateOne(
        { _id: battle._id },
        { $unset: { verseGroups: '', references: '' } },
      );
      stats.battlesCleaned += 1;
    } else {
      stats.groupsMigrated += embeddedGroups.length;
      stats.referencesMigrated += embeddedReferences.length;
      stats.battlesCleaned += 1;
    }
  }

  console.log(dryRun ? '[DRY RUN] Migration summary:' : 'Migration summary:');
  console.log(JSON.stringify(stats, null, 2));

  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
