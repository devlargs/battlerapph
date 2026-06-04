/**
 * Sets each emcee's imageSource to the FlipTop URL from scripts/emcees.json.
 * Matches by alias (case-insensitive). No S3 upload — DB field only.
 *
 * JSON shape: [{ "alias": "Loonie", "image": "https://www.fliptop.com.ph/..." }]
 * The "image" key is written to the emcee's imageSource field.
 *
 * Run from api/:
 *   yarn update:emcee-images
 *   yarn update:emcee-images -- --dry-run
 *   yarn update:emcee-images -- --alias Loonie
 */
import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';
import mongoose from 'mongoose';

const DEFAULT_INPUT = path.resolve(__dirname, 'emcees.json');

type EmceeImageEntry = {
  alias: string;
  image: string;
};

type EmceeDoc = {
  _id: string;
  alias: string;
  imageSource?: string | null;
};

type Stats = {
  total: number;
  updated: number;
  skippedNotFound: number;
  skippedUnchanged: number;
  errors: number;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseArgs(argv: string[]) {
  const inIdx = argv.indexOf('--in');
  const aliasIdx = argv.indexOf('--alias');
  const limitIdx = argv.indexOf('--limit');
  return {
    dryRun: argv.includes('--dry-run'),
    force: argv.includes('--force'),
    in: inIdx >= 0 ? path.resolve(argv[inIdx + 1]) : DEFAULT_INPUT,
    alias: aliasIdx >= 0 ? argv[aliasIdx + 1] : undefined,
    limit: limitIdx >= 0 ? parseInt(argv[limitIdx + 1], 10) : undefined,
  };
}

async function findEmceeByAlias(
  collection: mongoose.mongo.Collection<EmceeDoc>,
  alias: string,
): Promise<EmceeDoc | null> {
  return collection.findOne({
    alias: { $regex: new RegExp(`^${escapeRegex(alias.trim())}$`, 'i') },
  });
}

async function main() {
  const { dryRun, force, in: inputPath, alias: aliasFilter, limit } =
    parseArgs(process.argv.slice(2));

  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const entries = JSON.parse(
    fs.readFileSync(inputPath, 'utf8'),
  ) as EmceeImageEntry[];

  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error('Input must be a non-empty JSON array');
  }

  let targets = entries.filter((e) => e.alias?.trim() && e.image?.trim());
  if (aliasFilter) {
    const needle = aliasFilter.trim().toLowerCase();
    targets = targets.filter((e) => e.alias.trim().toLowerCase() === needle);
  }
  if (limit && limit > 0) targets = targets.slice(0, limit);

  const uri = process.env.MONGO_CONNECTION_URI;
  if (!uri) throw new Error('MONGO_CONNECTION_URI is not set');

  await mongoose.connect(uri);
  const emcees = mongoose.connection.db!.collection<EmceeDoc>('emcees');

  const stats: Stats = {
    total: targets.length,
    updated: 0,
    skippedNotFound: 0,
    skippedUnchanged: 0,
    errors: 0,
  };

  console.log(
    `Setting imageSource for ${targets.length} emcee(s) from ${inputPath} (dryRun=${dryRun}, force=${force})`,
  );

  for (let i = 0; i < targets.length; i++) {
    const { alias, image: imageSourceUrl } = targets[i];
    const imageSource = imageSourceUrl.trim();
    const label = `[${i + 1}/${targets.length}] ${alias}`;

    try {
      const emcee = await findEmceeByAlias(emcees, alias);
      if (!emcee) {
        console.warn(`${label} — not found in DB`);
        stats.skippedNotFound += 1;
        continue;
      }

      if (emcee.imageSource?.trim() === imageSource && !force) {
        console.log(`${label} — unchanged`);
        stats.skippedUnchanged += 1;
        continue;
      }

      if (dryRun) {
        console.log(`${label} — would set imageSource: ${imageSource}`);
        stats.updated += 1;
        continue;
      }

      await emcees.updateOne(
        { _id: emcee._id },
        {
          $set: {
            imageSource,
            updatedAt: new Date(),
          },
        },
      );

      console.log(`${label} — imageSource updated`);
      stats.updated += 1;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`${label} — error: ${message}`);
      stats.errors += 1;
    }
  }

  console.log('\nDone:', stats);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
