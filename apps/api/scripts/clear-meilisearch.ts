/**
 * Delete all documents from Meilisearch indexes (does not drop indexes or settings).
 *
 * Requires: MEILISEARCH_HOST, MEILISEARCH_MASTER_KEY, MEILISEARCH_ENVIRONMENT
 *
 * Run from api/:
 *   yarn clear:meilisearch
 *   yarn clear:meilisearch -- --dry-run
 *   yarn clear:meilisearch -- --indexes emcees,battles
 */
import 'dotenv/config';
import axios from 'axios';
import {
  clearIndex,
  createMeiliHttp,
  getMeiliConfig,
  INDEX_NAMES,
  indexUid,
  type IndexName,
} from './lib/meilisearch-sync';

function parseArgs(argv: string[]) {
  const indexesIdx = argv.indexOf('--indexes');
  const dryRun = argv.includes('--dry-run');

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

  return { dryRun, indexes };
}

async function indexExists(
  http: ReturnType<typeof createMeiliHttp>,
  uid: string,
): Promise<boolean> {
  try {
    await http.get(`/indexes/${uid}`);
    return true;
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response?.status === 404) return false;
    throw err;
  }
}

async function main() {
  const { dryRun, indexes } = parseArgs(process.argv.slice(2));
  const config = getMeiliConfig();
  const http = createMeiliHttp(config);

  console.log(
    `Meilisearch clear → ${config.host} (env=${config.environment}, indexes=${indexes.join(', ')}, dryRun=${dryRun})`,
  );

  for (const name of indexes) {
    const uid = indexUid(config.environment, name);
    if (!(await indexExists(http, uid))) {
      console.log(`  ${uid}: skipped (index does not exist)`);
      continue;
    }
    await clearIndex(http, uid, dryRun);
    console.log(`  ${uid}: ${dryRun ? 'would clear' : 'cleared'} all documents`);
  }

  console.log('\nDone.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
