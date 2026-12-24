# Tasks

## 1. Database

- [x] 1.1 Add a migration that replaces `public.web_search_battles` without the verse-text tier (same signature and result); verify by `npm run test` replaying it
- [x] 1.2 Update the migration checks that expected lyric-only battle hits (`web.mjs`, `lyric-reads.mjs`, `battle-lines-storage.mjs`, `site-search.mjs`) to expect none, and assert the function no longer reads `battle_lyric_words`; verify with `npm run test`
- [x] 1.3 Apply the migration to the hosted Supabase project and confirm `web_search_battles('skarm')` no longer returns Zaito vs Charron

## 2. Verify

- [x] 2.1 `npm run test` and `npm run typecheck` pass from the root
