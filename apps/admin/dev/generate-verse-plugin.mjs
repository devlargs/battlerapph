// The local "backend" of the Generate Verse button: a Vite dev-server endpoint
// that downloads a battle's YouTube audio and transcribes it with whisper.cpp
// on this machine. It exists only while `vite` serves (`apply: 'serve'`), so a
// built console has no such endpoint.
//
//   POST /__dev/generate-verse   { "youtubeId": "<11 characters>" }
//
// The answer is NDJSON, one step per line:
//   {"step":"downloading"}
//   {"step":"transcribing"}
//   {"step":"done","maxLength":60,"segments":[{ text, offsets, tokens }]}
//     (maxLength is the whisper `--max-len` used; offsets are milliseconds)
//   {"step":"error","stage":"setup|download|blocked|convert|transcribe","message":"…"}
//     (blocked: YouTube refuses this machine for now, whatever the video)
//
// Nothing is saved here. The browser turns the segments into verse lines and
// saves them through the signed-in user's own session.

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const GENERATE_VERSE_PATH = '/__dev/generate-verse';

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const MAX_BODY_BYTES = 1024;
const STDERR_TAIL = 4000;
/** A little over the queue's longest pause after a YouTube block (useTranscriptionQueue.ts). */
const AWAKE_AFTER_BLOCK_MS = 65 * 60_000;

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

const hostOf = (origin) => {
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('The request is too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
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
  const maxLength = positiveInt(env.whisperMaxLen, 60);

  let busy = false;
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

  async function transcribe(job, youtubeId, send) {
    await checkSetup(job);

    send({ step: 'downloading' });
    const downloadArgs = [
      '--format',
      'bestaudio/best',
      '--no-playlist',
      '--no-progress',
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
      '-i',
      join(job.dir, audio),
      '-vn',
      '-ar',
      '16000',
      '-ac',
      '1',
      '-c:a',
      'pcm_s16le',
      wav,
    ]);

    send({ step: 'transcribing' });
    const output = join(job.dir, 'transcript');
    // No `-nt`: it stops Whisper from timing its segments, and the line times
    // then drift by many seconds. `-ml` with `-sow` cuts long runs at a word.
    await run(job, 'transcribe', env.whisperCliPath, [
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
      '-ml',
      maxLength,
      '-sow',
      '-ojf',
      '-of',
      output,
      '-np',
    ]);

    let transcription;
    try {
      transcription = JSON.parse(await readFile(`${output}.json`, 'utf8')).transcription;
    } catch {
      throw new StageError('transcribe', 'whisper-cli wrote no transcript.');
    }
    return (Array.isArray(transcription) ? transcription : []).map((segment) => ({
      text: segment.text ?? '',
      offsets: segment.offsets,
      tokens: (segment.tokens ?? []).map((token) => ({ text: token.text, offsets: token.offsets })),
    }));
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
    const origin = req.headers.origin;
    if (origin && hostOf(origin) !== req.headers.host) {
      refuse(403, 'Only the admin console on this dev server may generate a verse.');
      return;
    }

    let youtubeId;
    try {
      youtubeId = JSON.parse(await readBody(req)).youtubeId;
    } catch {
      youtubeId = undefined;
    }
    if (typeof youtubeId !== 'string' || !YOUTUBE_ID.test(youtubeId)) {
      refuse(400, 'youtubeId must be an 11-character YouTube video id.');
      return;
    }
    if (busy) {
      refuse(409, 'A verse is already being generated. Wait for it to finish.');
      return;
    }

    busy = true;
    stayAwake();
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
      }
    });

    try {
      res.writeHead(200, {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      job.dir = await mkdtemp(join(tmpdir(), 'battlerapph-verse-'));
      const segments = await transcribe(job, youtubeId, send);
      send({ step: 'done', maxLength: Number(maxLength), segments });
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
      if (blocked) {
        // The queue waits and tries again, so the computer has to be awake for it.
        sleepTimer = setTimeout(rest, AWAKE_AFTER_BLOCK_MS);
        sleepTimer.unref();
      } else {
        rest();
      }
      busy = false;
      res.end();
    }
  }

  return {
    name: 'battlerapph:generate-verse',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(GENERATE_VERSE_PATH, (req, res) => {
        handle(req, res).catch((error) => {
          busy = false;
          server.config.logger.error(`generate-verse: ${error?.stack ?? error}`);
          res.destroy();
        });
      });
    },
  };
}
