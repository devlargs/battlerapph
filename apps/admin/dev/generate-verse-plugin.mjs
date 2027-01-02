// The local "backend" of the Generate Verse button: a Vite dev-server endpoint
// that downloads a battle's YouTube audio and transcribes it with whisper.cpp
// on this machine. It exists only while `vite` serves (`apply: 'serve'`), so a
// built console has no such endpoint.
//
//   POST /__dev/generate-verse   { "youtubeId": "<11 characters>", "start"?: 1076, "end"?: 2125 }
//     (start and end, in seconds, ask for a part of the video: a "range")
//
// The answer is NDJSON, one step per line:
//   {"step":"waiting"}   (a range, while another transcription is running)
//   {"step":"downloading"}
//   {"step":"transcribing"}
//   {"step":"done","maxLength":60,"from":0,"to":2125.86,"segments":[{ text, offsets, tokens }]}
//     (maxLength is the whisper `--max-len` used; offsets are milliseconds and
//     from/to the seconds that were transcribed, all from the start of the video)
//   {"step":"error","stage":"setup|download|blocked|convert|range|transcribe","message":"…"}
//     (blocked: YouTube refuses this machine for now, whatever the video)
//
// Nothing is saved here. The browser turns the segments into verse lines and
// saves them through the signed-in user's own session.

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isOwnOrigin, readBody } from './request.mjs';

export const GENERATE_VERSE_PATH = '/__dev/generate-verse';

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const MAX_BODY_BYTES = 1024;
const STDERR_TAIL = 4000;
/** 16 kHz mono 16-bit, what whisper-cli wants. */
const WAV_BYTES_PER_SECOND = 32_000;
/** A little over the queue's longest pause after a YouTube block (useTranscriptionQueue.ts). */
const AWAKE_AFTER_BLOCK_MS = 65 * 60_000;
/**
 * The queue starts its next battle some seconds after the last one, and later
 * from a background tab. With the display off, a Mac can fall asleep before that.
 */
const AWAKE_AFTER_JOB_MS = 2 * 60_000;

const YOUTUBE_BLOCK = /confirm you['’]re not a bot|HTTP Error 429|rate-limited by YouTube/i;

/**
 * Whether yt-dlp failed because YouTube refuses this machine for now, not
 * because of the video. Only its error lines count: a warning can be survived.
 */
export const isYoutubeBlock = (stderr) =>
  stderr.split(/\r?\n/).some((line) => /^\s*ERROR:/.test(line) && YOUTUBE_BLOCK.test(line));

class StageError extends Error {
  constructor(stage, message) {
    super(message);
    this.stage = stage;
  }
}

const positiveInt = (value, fallback) => {
  const number = Number.parseInt(value ?? '', 10);
  return Number.isInteger(number) && number > 0 ? String(number) : String(fallback);
};

/** Where Whisper cuts a long run of words (`--max-len`), as an argument. */
const maxLengthOf = (env) => positiveInt(env.whisperMaxLen, 60);

/** The range a request asks for, or null when its times make no sense. No end means the video's. */
export function parseRange({ start, end }) {
  const range = { start: start ?? 0, end: end ?? null, isPart: start != null || end != null };
  const isTime = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
  if (
    !isTime(range.start) ||
    (range.end !== null && !(isTime(range.end) && range.end > range.start))
  ) {
    return null;
  }
  return range;
}

/** The last line a tool wrote, which is where yt-dlp, ffmpeg and whisper put the reason. */
const lastLine = (text) => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.findLast((line) => /error/i.test(line)) ?? lines.at(-1) ?? '';
};

/**
 * Keeps macOS from idle-sleeping, so a queue left alone keeps going. Returns
 * the function that lets it sleep again. `-w` ends it with the dev server too.
 */
function keepAwake() {
  if (process.platform !== 'darwin') {
    return () => {};
  }
  const child = spawn('caffeinate', ['-i', '-w', String(process.pid)], { stdio: 'ignore' });
  child.on('error', () => {});
  return () => child.kill();
}

/**
 * The arguments of `whisper-cli` for one WAV file. Also used by
 * `score-transcription.mjs`, so a score is about what the button does.
 */
export function whisperArgs({ env, wav, output }) {
  // No `-nt`: it stops Whisper from timing its segments, and the line times
  // then drift by many seconds. `-ml` with `-sow` cuts long runs at a word.
  // `-mc 0`: with its own last words as context, Whisper that repeats a line
  // once can go on repeating it until the video ends. It also makes whisper.cpp
  // ignore `--prompt`, without a warning. A prompt with the emcees' names was
  // tried with room for it: more names right, but clearly more wrong words.
  return [
    '-m',
    env.whisperModelPath,
    '-f',
    wav,
    '-l',
    env.whisperLanguage || 'tl',
    '-t',
    positiveInt(env.whisperThreads, 4),
    '-bs',
    '5',
    '-bo',
    '5',
    '-mc',
    '0',
    '-ml',
    maxLengthOf(env),
    '-sow',
    '-ojf',
    '-of',
    output,
    '-np',
  ];
}

/**
 * @param {{
 *   whisperCliPath?: string, whisperModelPath?: string, whisperLanguage?: string,
 *   whisperThreads?: string, whisperMaxLen?: string, ytDlpPath?: string,
 *   ffmpegPath?: string, youtubeCookiesFile?: string,
 * }} env
 */
export function generateVersePlugin(env = {}) {
  const ytDlp = env.ytDlpPath || 'yt-dlp';
  const ffmpeg = env.ffmpegPath || 'ffmpeg';
  const maxLength = maxLengthOf(env);

  let busy = false;
  /** Ranges waiting for the running job, oldest first. They go before the queue's next battle. */
  const turns = [];
  let letSleep = null;
  let sleepTimer;

  function stayAwake() {
    clearTimeout(sleepTimer);
    letSleep ??= keepAwake();
  }

  function rest() {
    letSleep?.();
    letSleep = null;
  }

  /** Resolves when it is this job's turn, or when its request has closed. */
  function waitForTurn(job) {
    return new Promise((resolve) => {
      turns.push({ job, resolve });
    });
  }

  /** Ends a job: `busy` stays set when a waiting range takes over. */
  function passTurn() {
    const next = turns.shift();
    if (next) {
      next.resolve(true);
    } else {
      busy = false;
    }
  }

  /** Runs one tool without a shell. `job.child` is the process to kill if the request closes. */
  function run(job, stage, command, args) {
    return new Promise((resolve, reject) => {
      if (job.aborted) {
        reject(new StageError(stage, 'Stopped.'));
        return;
      }
      let stderr = '';
      const child = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'] });
      job.child = child;
      child.stderr.on('data', (chunk) => {
        stderr = (stderr + chunk).slice(-STDERR_TAIL);
      });
      child.on('error', (error) => {
        job.child = null;
        reject(
          new StageError(
            error.code === 'ENOENT' ? 'setup' : stage,
            error.code === 'ENOENT' ? `${command} was not found on this machine.` : error.message
          )
        );
      });
      child.on('close', (code) => {
        job.child = null;
        if (code === 0) {
          resolve();
        } else if (stage === 'download' && isYoutubeBlock(stderr)) {
          reject(
            new StageError(
              'blocked',
              'YouTube is refusing downloads from this computer for now. Try again later.'
            )
          );
        } else {
          reject(new StageError(stage, lastLine(stderr) || `${command} exited with code ${code}.`));
        }
      });
    });
  }

  /** Fails with stage `setup`, naming the variable or tool that is missing. */
  async function checkSetup(job) {
    for (const [name, value] of [
      ['WHISPER_CLI_PATH', env.whisperCliPath],
      ['WHISPER_MODEL_PATH', env.whisperModelPath],
    ]) {
      if (!value) {
        throw new StageError(
          'setup',
          `Whisper is not set up: ${name} is not set in apps/admin/.env.local.`
        );
      }
      if (!existsSync(value)) {
        throw new StageError(
          'setup',
          `Whisper is not set up: ${name} points to ${value}, which does not exist.`
        );
      }
    }
    if (env.youtubeCookiesFile && !existsSync(env.youtubeCookiesFile)) {
      throw new StageError(
        'setup',
        `YOUTUBE_COOKIES_FILE points to ${env.youtubeCookiesFile}, which does not exist.`
      );
    }
    for (const [tool, command, args, variable] of [
      ['yt-dlp', ytDlp, ['--version'], 'YT_DLP_PATH'],
      ['ffmpeg', ffmpeg, ['-version'], 'FFMPEG_PATH'],
    ]) {
      try {
        await run(job, 'setup', command, args);
      } catch (error) {
        if (job.aborted) {
          throw error;
        }
        throw new StageError(
          'setup',
          `${tool} is not installed, or ${variable} is wrong (tried "${command}"). Install it or set ${variable} in apps/admin/.env.local.`
        );
      }
    }
  }

  async function transcribe(job, youtubeId, range, send) {
    await checkSetup(job);

    send({ step: 'downloading' });
    const downloadArgs = [
      '--format',
      'bestaudio/best',
      '--no-playlist',
      '--no-progress',
      // By default yt-dlp leaves out a part it cannot get and reports success.
      '--abort-on-unavailable-fragments',
      '--output',
      join(job.dir, 'audio.%(ext)s'),
    ];
    if (env.youtubeCookiesFile) {
      downloadArgs.push('--cookies', env.youtubeCookiesFile);
    }
    if (env.ffmpegPath) {
      downloadArgs.push('--ffmpeg-location', env.ffmpegPath);
    }
    await run(job, 'download', ytDlp, [
      ...downloadArgs,
      '--',
      `https://www.youtube.com/watch?v=${youtubeId}`,
    ]);
    const audio = (await readdir(job.dir)).find((name) => name.startsWith('audio.'));
    if (!audio) {
      throw new StageError('download', 'yt-dlp downloaded no audio for this video.');
    }

    // whisper-cli wants 16 kHz mono 16-bit WAV.
    const wav = join(job.dir, 'speech.wav');
    await run(job, 'convert', ffmpeg, [
      '-nostdin',
      '-y',
      '-loglevel',
      'error',
      ...(range.start > 0 ? ['-ss', String(range.start)] : []),
      '-i',
      join(job.dir, audio),
      ...(range.end === null ? [] : ['-t', String(range.end - range.start)]),
      '-vn',
      '-ar',
      '16000',
      '-ac',
      '1',
      '-c:a',
      'pcm_s16le',
      wav,
    ]);
    const seconds = (await stat(wav)).size / WAV_BYTES_PER_SECOND;
    if (range.start > 0 && seconds < 0.1) {
      throw new StageError('range', 'The video ends before the start time.');
    }

    send({ step: 'transcribing' });
    const output = join(job.dir, 'transcript');
    await run(job, 'transcribe', env.whisperCliPath, whisperArgs({ env, wav, output }));

    let transcription;
    try {
      transcription = JSON.parse(await readFile(`${output}.json`, 'utf8')).transcription;
    } catch {
      throw new StageError('transcribe', 'whisper-cli wrote no transcript.');
    }
    const inVideo = (offsets) =>
      offsets && {
        from: offsets.from + range.start * 1000,
        to: offsets.to + range.start * 1000,
      };
    const segments = (Array.isArray(transcription) ? transcription : []).map((segment) => ({
      text: segment.text ?? '',
      offsets: inVideo(segment.offsets),
      tokens: (segment.tokens ?? []).map((token) => ({
        text: token.text,
        offsets: inVideo(token.offsets),
      })),
    }));
    return { segments, from: range.start, to: range.start + seconds };
  }

  async function handle(req, res) {
    const answer = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/x-ndjson; charset=utf-8' });
      res.end(`${JSON.stringify(body)}\n`);
    };
    const refuse = (status, message) =>
      answer(status, { step: 'error', stage: 'request', message });

    if (req.method !== 'POST') {
      refuse(405, 'Use POST.');
      return;
    }
    // A page on another site must not be able to start a job on this machine.
    if (!isOwnOrigin(req)) {
      refuse(403, 'Only the admin console on this dev server may generate a verse.');
      return;
    }

    let body;
    try {
      body = JSON.parse(await readBody(req, MAX_BODY_BYTES));
    } catch {
      body = null;
    }
    const youtubeId = body?.youtubeId;
    if (typeof youtubeId !== 'string' || !YOUTUBE_ID.test(youtubeId)) {
      refuse(400, 'youtubeId must be an 11-character YouTube video id.');
      return;
    }
    const range = parseRange(body);
    if (!range) {
      refuse(400, 'start and end must be seconds, with the end after the start.');
      return;
    }
    if (busy && !range.isPart) {
      refuse(409, 'A verse is already being generated. Wait for it to finish.');
      return;
    }

    let blocked = false;
    const job = { child: null, aborted: false, dir: '' };
    const send = (line) => {
      if (!job.aborted) {
        res.write(`${JSON.stringify(line)}\n`);
      }
    };
    res.on('close', () => {
      if (!res.writableEnded) {
        job.aborted = true;
        job.child?.kill();
        const turn = turns.findIndex((waiting) => waiting.job === job);
        if (turn !== -1) {
          turns.splice(turn, 1)[0].resolve(false);
        }
      }
    });

    res.writeHead(200, {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    if (busy) {
      send({ step: 'waiting' });
      if (!(await waitForTurn(job))) {
        return;
      }
    }
    busy = true;
    stayAwake();

    try {
      job.dir = await mkdtemp(join(tmpdir(), 'battlerapph-verse-'));
      const transcript = await transcribe(job, youtubeId, range, send);
      send({ step: 'done', maxLength: Number(maxLength), ...transcript });
    } catch (error) {
      blocked = error instanceof StageError && error.stage === 'blocked';
      send({
        step: 'error',
        stage: error instanceof StageError ? error.stage : 'transcribe',
        message: error instanceof Error ? error.message : String(error),
      });
    } finally {
      if (job.dir) {
        await rm(job.dir, { recursive: true, force: true }).catch(() => {});
      }
      // After a block the queue waits and tries again, so the computer has to be awake for it.
      sleepTimer = setTimeout(rest, blocked ? AWAKE_AFTER_BLOCK_MS : AWAKE_AFTER_JOB_MS);
      sleepTimer.unref();
      passTurn();
      res.end();
    }
  }

  return {
    name: 'battlerapph:generate-verse',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(GENERATE_VERSE_PATH, (req, res) => {
        handle(req, res).catch((error) => {
          server.config.logger.error(`generate-verse: ${error?.stack ?? error}`);
          res.destroy();
        });
      });
    },
  };
}
