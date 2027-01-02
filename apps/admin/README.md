# Mantine Vite template

## Features

This template comes with the following features:

- [PostCSS](https://postcss.org/) with [mantine-postcss-preset](https://mantine.dev/styles/postcss-preset)
- [TypeScript](https://www.typescriptlang.org/)
- [Storybook](https://storybook.js.org/)
- [Vitest](https://vitest.dev/) setup with [React Testing Library](https://testing-library.com/docs/react-testing-library/intro)
- ESLint setup with [eslint-config-mantine](https://github.com/mantinedev/eslint-config-mantine)

## npm scripts

## Build and dev scripts

- `dev` – start development server
- `build` – build production version of the app
- `preview` – locally preview production build

### Testing scripts

- `typecheck` – checks TypeScript types
- `lint` – runs ESLint
- `prettier:check` – checks files with Prettier
- `vitest` – runs vitest tests
- `vitest:watch` – starts vitest watch
- `test` – runs `vitest`, `prettier:check`, `lint` and `typecheck` scripts

### Other scripts

- `storybook` – starts storybook dev server
- `storybook:build` – build production storybook bundle to `storybook-static`
- `prettier:write` – formats all files with Prettier

## Generate Verse (local only)

Superadmins get a **Generate Verse** button on Empty battles in the Battles
list, but only in the console started with `npm run admin`. It transcribes the
battle's YouTube audio on your own computer and saves a draft of the lines.
The deployed console has no such button.

Set it up once:

1. Install the tools. On macOS:

   ```bash
   brew install yt-dlp ffmpeg whisper-cpp
   ```

   On Windows, install yt-dlp and ffmpeg (for example
   `winget install yt-dlp.yt-dlp Gyan.FFmpeg`) and download a
   [whisper.cpp release](https://github.com/ggml-org/whisper.cpp/releases), or
   build it from source. You need its `whisper-cli` program. With an NVIDIA
   card, take `whisper-bin-win-cuda-12.4.0-x64.zip` (it runs on the GPU);
   otherwise `whisper-bin-x64.zip`. Unzip it anywhere: `whisper-cli.exe` is in
   its `Release` folder.

2. Download a ggml model from
   <https://huggingface.co/ggerganov/whisper.cpp/tree/main>.
   `ggml-large-v3.bin` (3.1 GB) hears the most words:

   ```bash
   mkdir -p ~/whisper-models
   curl -L -o ~/whisper-models/ggml-large-v3.bin \
     https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3.bin
   ```

   `ggml-large-v3-turbo.bin` (1.6 GB) is about four times faster and needs
   half the memory. It misses a few more words, but its lines follow the
   bars more closely.

3. Create `apps/admin/.env.local` (gitignored) with full paths:

   ```bash
   WHISPER_CLI_PATH=/opt/homebrew/bin/whisper-cli
   WHISPER_MODEL_PATH=/Users/you/whisper-models/ggml-large-v3.bin
   ```

   On Windows, use forward slashes:

   ```bash
   WHISPER_CLI_PATH=C:/Users/you/whisper.cpp/Release/whisper-cli.exe
   WHISPER_MODEL_PATH=C:/Users/you/whisper-models/ggml-large-v3.bin
   ```

   winget adds `yt-dlp` to `PATH` only for terminals opened after the
   install. If the console still says yt-dlp is not installed, open a new
   terminal or set `YT_DLP_PATH` to the full path of `yt-dlp.exe`
   (`where yt-dlp` prints it).

   `.env.example` lists the optional settings (language, threads, line
   length, tool paths, YouTube cookies).

4. Restart `npm run admin`, sign in as a superadmin and open **Verses**.

Click **Generate Verse** on a battle, then **Add to queue** on as many others
as you like. They are transcribed one at a time while you use the console or
leave it. The floating **Queue** button shows the progress and lets you stop,
remove or retry a battle. Keep one console tab and `npm run admin` open; after a
reload or a restart the queue goes on, and the interrupted battle starts over.
A Mac does not go to sleep by itself while transcribing, but closing the lid
still puts it to sleep.

When a finished battle has a minute or more without any line, its entry in the
queue names that part, for example "No lines from 17:56 to 35:25". Music can be
the reason. If something is said there, open the verse editor and click
**Generate verse range**: give a start time and an end time (empty means the end
of the video) and the new lines replace every line in that range, hidden ones
included, with their highlights and references. The form says how many that is.
Lines outside the range stay as they are, Undo brings the old lines back, and
nothing is stored until you click **Save**. A range that fails replaces nothing. A range waits for a battle that is already being transcribed
and then goes before the rest of the queue. Leaving the editor does not stop it;
reloading the page does.

On an Apple M-series laptop a 13-minute battle takes about two minutes with
`large-v3` and about half a minute with `large-v3-turbo`. The result is a
draft: every line has the speaker "Unassigned" and no round, and
the battle stays unpublished until you publish it. If YouTube changes and the
download starts failing, update yt-dlp (`brew upgrade yt-dlp`).

After many downloads in a row YouTube may refuse your connection for a while
("Sign in to confirm you're not a bot"). The queue then pauses and tries again
by itself after 15 minutes, then 30, then every hour; **Try now** in the panel
skips the wait. If it keeps happening, you can let yt-dlp use a signed-in
session: export YouTube's cookies to a `cookies.txt` file as
[yt-dlp describes](https://github.com/yt-dlp/yt-dlp/wiki/Extractors#exporting-youtube-cookies),
keep it outside the repo, set `YOUTUBE_COOKIES_FILE` in `.env.local` to its full
path and restart `npm run admin`. YouTube may restrict an account used this way,
so do not use one you cannot lose. The file gives access to that account: never
share or commit it.

## Generate Details (local only)

Superadmins get a **Generate Details** button on every row of the Emcees page,
but only in the console started with `npm run admin`. It searches the web for
the emcee's names, descriptions and social profiles with Claude (Haiku, medium
effort) and saves them. It runs on your own Claude subscription, also when an
`ANTHROPIC_API_KEY` is set on your computer.

Set it up once: install [Claude Code](https://code.claude.com/docs), run
`claude` in a terminal to sign in, and restart `npm run admin`. On Windows use
the native installer, because the npm version cannot be started from here.

Only details with at least 95% confidence and a source are saved, and only
where the emcee has nothing yet ("N/A" counts as nothing). The confidence is
Claude's own estimate, so look over what was added (**Review** in the panel).

Emcees are done one at a time; click **Add to queue** on as many as you like.
The floating **Details** button shows what Claude is searching for or reading,
who is waiting, what was added and why one failed. The queue survives a reload,
but it only moves on while a console tab and the dev server are open.
