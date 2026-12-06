# Tasks

## 1. Database

- [x] 1.1 Add migration: `youtube_published_at`, `youtube_duration_seconds` on `battles`, trigger clearing them when the first video link changes, `web_battle_detail` returning `youtubePublishedAt`, `youtubeDurationSeconds`, `createdAt`; verify with new checks in `tools/src/migration-checks/web.mjs` and `npm run test -w battlerapph-tools`
- [x] 1.2 Apply the migration to the remote project and verify the columns exist with a query

## 2. YouTube service

- [x] 2.1 Make `refresh` request `snippet,contentDetails` too and store publish time and duration (parsed from ISO 8601) even without counts; verify with `deno check` and by calling the deployed function for a battle
- [x] 2.2 Deploy the `youtube` function and add `npm run backfill:video-details -w battlerapph-tools`; verify the deploy succeeds and the script's count mode lists the battles still missing `youtube_published_at`

## 3. Website

- [x] 3.1 Add the fields to `BattleDetail` and `BattleSeo`; implement the upload-date fallback and ISO 8601 duration in `json-ld.ts`; verify with a new `lib/seo/json-ld.test.ts` covering publish time, event-date fallback, created-at fallback and duration
- [x] 3.2 Run the web app and check a battle page's JSON-LD carries `uploadDate` and `duration`; run root `npm run typecheck`, `npm run test`, lint and build

## Workflow follow-up

- Set `YOUTUBE_API_KEY` on the Supabase project (it is not set, so refreshes return no data), then run `npm run backfill:video-details -w battlerapph-tools -- run`.
- Archive the change.
- Commit to `staging` with "fixes #7".
- After deploy, validate a battle page with Google's Rich Results Test (manual).
