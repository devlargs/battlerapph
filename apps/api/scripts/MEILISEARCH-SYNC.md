# Meilisearch index sync

Syncs MongoDB collections into Meilisearch for site search.

## Indexes

| Index UID | Source | Primary key |
|-----------|--------|-------------|
| `{env}_emcees` | `emcees` collection | `_id` (includes `socials`: facebook, instagram, twitter, youtube, spotify) |
| `{env}_battles` | `battles` collection | `_id` |
| `{env}_lines` | `battles.verses[]` (one doc per line) | `{battleId}_{lineUid\|lineId}` |
| `{env}_events` | `events` collection | `_id` |
| `{env}_leagues` | `leagues` collection | `_id` |

`{env}` = `MEILISEARCH_ENVIRONMENT` (e.g. `development`, `staging`, `production`).

## Environment

```bash
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_MASTER_KEY=***REMOVED***
MEILISEARCH_ENVIRONMENT=development
MONGO_CONNECTION_URI=...
```

## Run

From `api/`:

```bash
yarn sync:meilisearch
yarn sync:meilisearch -- --dry-run
yarn sync:meilisearch -- --indexes emcees,battles
yarn sync:meilisearch -- --skip-clear   # append/update without wiping index first
```

Each sync run (by default) clears the target index(es) and re-imports all documents.

### Clear only (no Mongo re-import)

```bash
yarn clear:meilisearch
yarn clear:meilisearch -- --dry-run
yarn clear:meilisearch -- --indexes emcees,battles
```

Removes all documents from the index(es). Indexes and settings are kept.

## Lines index

Each battle verse line becomes a searchable document with `text`, `speaker`, `battleName`, and denormalized `eventId` / `leagueId` for filtering.

Battle documents include `emceeIds`, `emceeAliases`, and `emceeImageSources` (parallel arrays, sourced from each emcee’s `imageSource` in MongoDB).
