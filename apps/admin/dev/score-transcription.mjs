// Scores Generate Verse against battles whose lines were corrected by hand.
// Run it before and after a change to the transcription, from apps/admin:
//
//   node --env-file=../../tools/.env dev/score-transcription.mjs [--label <name>] [--raw-names]
//
// --raw-names scores the lines without the emcee name corrections.
//
// It needs the same .env and .env.local as Generate Verse, and only reads from
// the database. Lines are not public, so it takes SUPABASE_SERVICE_ROLE_KEY (the
// secret key) from tools/.env; never put that key in this app. The audio and each label's transcripts are kept in the temp
// folder, so changing only what happens after Whisper needs no new run.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createServer, loadEnv } from 'vite';
import { whisperArgs } from './generate-verse-plugin.mjs';
import { countRepeats, scoredWindows, scoreTranscript } from './transcript-score.mjs';

const JUDGING = 1000;
/** `rounds`: the corrected ones. Add a battle when its lines are finished. */
const BATTLES = [
  { id: 'btl_df718249-1337-4031-a8d2-489cf3b3eeb7', rounds: [1, 2, 3, JUDGING] }, // Loonie vs Mhot
  { id: 'btl_f51d42c4-2864-4a98-aeb6-9f8b0f3f70a9', rounds: [1, 2, 3] }, // Poison13 vs Keelan
];

const { values } = parseArgs({
  options: {
    label: { type: 'string', default: 'current' },
    'raw-names': { type: 'boolean', default: false },
  },
});
const root = resolve(import.meta.dirname, '..');
const vars = loadEnv('development', root, '');
const env = {
  whisperModelPath: vars.WHISPER_MODEL_PATH,
  whisperLanguage: vars.WHISPER_LANGUAGE,
  whisperThreads: vars.WHISPER_THREADS,
  whisperMaxLen: vars.WHISPER_MAX_LEN,
};
const cache = join(tmpdir(), 'battlerapph-score');
mkdirSync(cache, { recursive: true });

function run(command, args) {
  const { status, error, stderr } = spawnSync(command, args, {
    stdio: ['ignore', 'ignore', 'pipe'],
    encoding: 'utf8',
    maxBuffer: 1024 ** 3,
  });
  if (error || status !== 0) {
    throw new Error(`${command} failed: ${error?.message ?? stderr.slice(-2000)}`);
  }
}

async function read(path) {
  const response = await fetch(`${vars.VITE_SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '' },
  });
  if (!response.ok) {
    throw new Error(`The database answered ${response.status}: ${await response.text()}`);
  }
  return response.json();
}

function audioOf(youtubeId) {
  const wav = join(cache, `${youtubeId}.wav`);
  if (!existsSync(wav)) {
    const audio = join(cache, `${youtubeId}.audio`);
    const url = `https://www.youtube.com/watch?v=${youtubeId}`;
    run(vars.YT_DLP_PATH || 'yt-dlp', ['-f', 'bestaudio/best', '--no-playlist', '-o', audio, url]);
    const pcm = ['-vn', '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le'];
    run(vars.FFMPEG_PATH || 'ffmpeg', [
      '-nostdin',
      '-y',
      '-loglevel',
      'error',
      '-i',
      audio,
      ...pcm,
      wav,
    ]);
  }
  return wav;
}

const server = await createServer({
  root,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
});
try {
  const { segmentsToVerseLines } = await server.ssrLoadModule('/src/lib/generatedVerse.ts');
  const rows = [];
  for (const { id, rounds } of BATTLES) {
    const [battle] = await read(
      `battles?select=name,youtube_id,battle_emcees(emcee:emcees(alias))&id=eq.${id}`
    );
    const stored = await read(
      `battle_lines?select=text,timestamp,roundNumber:round_number&battle_id=eq.${id}&order=line_id`
    );
    const names = battle.battle_emcees.map(({ emcee }) => emcee.alias);
    const wav = audioOf(battle.youtube_id);

    const output = join(cache, `${battle.youtube_id}-${values.label}`);
    const timeFile = `${output}.seconds`;
    if (!existsSync(timeFile)) {
      console.log(`Transcribing ${battle.name}…`);
      const start = Date.now();
      run(vars.WHISPER_CLI_PATH, whisperArgs({ env, wav, output }));
      writeFileSync(timeFile, String(Math.round((Date.now() - start) / 1000)));
    }
    const { transcription } = JSON.parse(readFileSync(`${output}.json`, 'utf8'));
    const lines = segmentsToVerseLines(transcription, values['raw-names'] ? {} : { names });
    const score = scoreTranscript({ windows: scoredWindows(stored, rounds), lines, names });
    rows.push({
      battle: battle.name,
      'word errors': `${(score.wordErrorRate * 100).toFixed(1)}% of ${score.words}`,
      'names right': `${score.namesRight} of ${score.names}`,
      'names invented': score.namesExtra,
      'repeated lines': countRepeats(transcription),
      seconds: Number(readFileSync(timeFile, 'utf8')),
    });
  }
  console.log(`\n${values.label}${values['raw-names'] ? ', names as heard' : ''}`);
  console.table(rows);
} finally {
  await server.close();
}
