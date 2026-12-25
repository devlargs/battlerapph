# Design

## Context

- There is no backend server, and Supabase edge functions (Deno) cannot run
  yt-dlp, ffmpeg or whisper.cpp. Transcription has to run on the superadmin's
  MacBook, which is where the console is run with `npm run admin` (Vite dev
  server, port 5173). One Supabase project serves both local and deployed
  consoles, so a local save lands in the real data.
- `tools/src/generate-verse.mjs` already runs yt-dlp and whisper-cli with the
  settings the old API used (`-l tl -bs 5 -bo 5`, JSON output). It writes the
  legacy `battles.verse` text column with the service role key, so its result
  never reaches the editor, which reads `battles.verses` (JSON lines) through
  `save_battle_verses`.
- The verse editor plays `battles.youtube_id`, and a line's `timestamp` is in
  seconds on that video. Lines are `VerseLineJson`
  (`id, uid, timestamp, roundNumber, speaker, text, hidden?`).
  `buildSaveBattleVersesArgs` validates them, and `saveBattleVerses` sends them
  with `baseRevision` (stale saves fail with `battle_verses_stale`).
- `useCurrentUserRole()` gives the signed-in role. The Verses list actions are
  in `src/pages/Verses/components/VersesTable.tsx`.

## Goals / Non-Goals

**Goals:**
- One click from the Verses list to a saved, editor-ready draft for an Empty
  battle, run on the local machine.
- Lines identical in shape to hand-made lines, built by a pure, tested
  formatter.
- Zero footprint in deployed builds: no button, no endpoint, no Whisper code.

**Non-Goals:**
- Speaker diarisation or round detection. Lines get speaker "Unassigned" and
  no round, to be fixed in the editor.
- Hosted transcription (Railway worker, LemonFox). It can be added later
  behind the same endpoint contract.
- Regenerating over existing lines, and transcribing battle parts as one.

## Decisions

### 1. A Vite dev-server plugin is the local "backend"
`apps/admin/dev/generate-verse-plugin.mjs` registers
`POST /__dev/generate-verse` through `configureServer` with
`apply: 'serve'`, so `vite build` never includes it. The request carries
`{ youtubeId }`. The plugin downloads the audio with yt-dlp into a temp dir
(`mkdtemp`, removed in `finally`), converts it to 16 kHz mono WAV with ffmpeg
(whisper-cli's expected input), runs whisper-cli, and returns the segments.
- *Alternatives:* a separate tools worker that polls a jobs table needs a
  migration, a service role key and a second process to keep running. Calling
  the existing tools script from the browser isn't possible. The dev-server
  plugin runs exactly when the button can be seen.
- Safety: `youtubeId` must match `^[A-Za-z0-9_-]{11}$`, and the plugin builds
  the URL itself. All processes are started with `spawn(cmd, argsArray)`, with
  no shell. The dev server already listens on localhost only. The plugin
  refuses a second job while one runs (HTTP 409).

### 2. Progress is streamed as NDJSON
The response is `application/x-ndjson`. It sends `{step:'downloading'}`,
`{step:'transcribing'}`, then `{step:'done', segments:[…]}` or
`{step:'error', stage, message}`. The client reads it with
`fetch().body.getReader()`. A transcription takes minutes, and one long
request with progress lines is simpler than polling.

### 3. whisper.cpp does the first bar split
whisper-cli runs with `-l $WHISPER_LANGUAGE (tl) -t -bs 5 -bo 5` (same as
today), plus `-ml $WHISPER_MAX_LEN (60) -sow -ojf -np`. `--max-len` with
`--split-on-word` makes whisper.cpp cut segments near bar length at word
boundaries, each with its own `offsets.from` (ms). `-ojf` (full JSON) adds
per-token offsets in case the formatter needs to split further.
- `-nt` is left out, unlike the old script. Tested on a real battle, it stops
  Whisper from timing its segments: the text of a bar said at 11 s came back
  at 0 s, and only the length cuts were left as line breaks.
- whisper.cpp finishes the word it is in before it cuts, so its segments run a
  few characters past `--max-len` (61 to 64 characters for 11 of 354 segments
  in the test battle). The formatter's limit is therefore `--max-len` plus 12
  characters, so a whole bar isn't cut in half for being two characters over.

### 4. A pure formatter in `src/lib/generatedVerse.ts`
`segmentsToVerseLines(segments, { maxLength, newUid })` returns
`VerseLineJson[]`. The browser runs it, not the plugin, so it is unit-tested
with Vitest next to the other admin code and uses the same `vln_` uid rule
(`generateLineUid` is exported from `verse-normalization.ts`). In order, it:
1. strips `[…]`, `(…)` tags, `♪`/`♫` and `*…*`, then collapses whitespace
   and trims;
2. drops trailing periods (`.`, `…`), as the old script did, and keeps all
   other punctuation and casing;
3. drops empty segments, and segments whose case-folded text equals the
   previous kept line's (repeated Whisper hallucinations);
4. splits any segment still over `maxLength` (the `--max-len` used plus 12,
   see decision 3) at word boundaries, into as few pieces as fit and of even
   length. Each piece's
   time comes from its first token's offset, or from an even spread across
   the segment when tokens are missing;
5. sets the timestamp to seconds rounded to 0.01, numbers ids from 1, and sets
   `roundNumber: null`, `speaker: 'Unassigned'`.
The result goes through `buildSaveBattleVersesArgs` validation like any save.

### 5. The save goes through the user's own session
After `done`, the client calls the existing `saveBattleVerses(battleId,
{ verses, baseRevision })`. `baseRevision` is the battle's `versesRevision`,
read when the button was clicked, and groups, rhyme tags and references are
left undefined. RLS, the stamped `updated_by`, status becoming In Progress
and the stale check all work as for an editor save. No service role key is
on the machine and no migration is needed. Before downloading, the client
also re-reads the battle and refuses if it has lines.

### 6. Visibility gate: `import.meta.env.DEV && role === 'superadmin' && status === 'EMPTY'`
`import.meta.env.DEV` is a build-time constant, so the deployed bundle
removes the button and its modal as dead code. The endpoint doesn't exist
there either.

### 7. Configuration in `apps/admin/.env.local` (not `VITE_`)
`WHISPER_CLI_PATH`, `WHISPER_MODEL_PATH`, `WHISPER_LANGUAGE`,
`WHISPER_THREADS`, `WHISPER_MAX_LEN`, `YT_DLP_PATH`, `FFMPEG_PATH`,
`YOUTUBE_COOKIES_FILE`. `vite.config.mjs` reads them with
`loadEnv(mode, cwd, '')` and passes them only to the plugin, so they never
reach the browser. The plugin checks that paths exist, and missing ones fail
with stage `setup` and a message naming the variable.

### 8. Retire `tools/src/generate-verse.mjs`
It writes a column nothing reads. Keeping two generators would let them drift
apart. The script, its `generate:verse` npm script and the mentions in
`supabase/CLAUDE.md` and `tools` docs are removed or pointed at the button.

## Risks / Trade-offs

- [The dev server is the job runner: closing the tab or stopping Vite stops
  the job] → Nothing is saved until the end, so an aborted run leaves the
  battle Empty. The plugin kills child processes when the request closes.
- [Hallucinations and Tagalog/English mixing lower accuracy] → It is a draft:
  the battle stays In Progress, never Published, and every line is
  "Unassigned", so it is visibly unreviewed.
- [yt-dlp breaks when YouTube changes] → The error message is shown as is.
  `YOUTUBE_COOKIES_FILE` and `YT_DLP_PATH` allow an updated binary.
- [A local console writes production data] → This is the same as any local
  admin edit today. The superadmin gate, the Empty-only gate and the stale
  check keep it from overwriting work.
- [Long Vite requests] → The Vite dev server has no request timeout. The
  stream keeps the connection busy.

## Migration Plan

No database or deploy step. Install `yt-dlp`, `ffmpeg` and a whisper.cpp
build with a ggml model on the MacBook, fill `apps/admin/.env.local`, and run
`npm run admin`. To roll back, revert the commit. The removed tools script is
still in git history.
