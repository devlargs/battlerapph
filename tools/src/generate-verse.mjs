// Drafts a battle's verse from its YouTube audio. This used to be the API's
// generateVerse mutation; it needs yt-dlp, ffmpeg and Whisper on the machine,
// which no hosted function has, so it runs locally against Supabase.
//
//   node --env-file=.env src/generate-verse.mjs <battle id or slug> [--force]
//
// .env (tools/.env, gitignored):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
//   WHISPER_CLI_PATH, WHISPER_MODEL_PATH   local whisper.cpp (preferred), or
//   WHISPER_API_TOKEN                      LemonFox's hosted Whisper
//   WHISPER_LANGUAGE (tl), WHISPER_THREADS (4), WHISPER_BEAM_SIZE (5), WHISPER_BEST_OF (5)
//   FFMPEG_PATH                            optional; ffmpeg on PATH otherwise
//   YOUTUBE_COOKIES_FILE                   optional cookies.txt for yt-dlp
//
// Only an EMPTY battle is filled unless --force is given.

import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const [target, ...flags] = process.argv.slice(2)
const force = flags.includes('--force')
if (!target) {
  console.error('usage: node --env-file=.env src/generate-verse.mjs <battle id or slug> [--force]')
  process.exit(1)
}

for (const name of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) {
  if (!process.env[name]) {
    console.error(`${name} is not set`)
    process.exit(1)
  }
}

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'inherit', 'inherit'] })
    child.on('error', reject)
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`))))
  })
}

async function downloadAudio(url, dir, index) {
  const args = ['-x', '--audio-format', 'mp3', '-o', join(dir, `part-${index}.%(ext)s`), url]
  if (process.env.FFMPEG_PATH) args.unshift('--ffmpeg-location', process.env.FFMPEG_PATH)
  if (process.env.YOUTUBE_COOKIES_FILE) args.unshift('--cookies', process.env.YOUTUBE_COOKIES_FILE)
  try {
    await run('yt-dlp', args)
  } catch {
    await run(process.platform === 'win32' ? 'python' : 'python3', ['-m', 'yt_dlp', ...args])
  }
  const file = readdirSync(dir).find((name) => name.startsWith(`part-${index}.`))
  if (!file) throw new Error(`yt-dlp produced no audio for ${url}`)
  return join(dir, file)
}

async function transcribeLocally(audioPath, dir) {
  const outputBase = join(dir, `whisper-${Date.now()}`)
  await run(process.env.WHISPER_CLI_PATH, [
    '-m', process.env.WHISPER_MODEL_PATH,
    '-f', audioPath,
    '-l', process.env.WHISPER_LANGUAGE || 'tl',
    '-t', process.env.WHISPER_THREADS || '4',
    '-bs', process.env.WHISPER_BEAM_SIZE || '5',
    '-bo', process.env.WHISPER_BEST_OF || '5',
    '-nt', '-np', '-oj', '-of', outputBase,
  ])
  const parsed = JSON.parse(readFileSync(`${outputBase}.json`, 'utf8'))
  return (parsed.transcription ?? []).map((segment) => segment.text?.trim() ?? '').filter(Boolean).join(' ').trim()
}

async function transcribeWithLemonFox(audioPath) {
  const form = new FormData()
  form.append('file', new Blob([readFileSync(audioPath)]), 'audio.mp3')
  form.append('language', process.env.WHISPER_LANGUAGE || 'tl')
  const response = await fetch('https://api.lemonfox.ai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.WHISPER_API_TOKEN}` },
    body: form,
  })
  if (!response.ok) throw new Error(`LemonFox answered ${response.status}`)
  return ((await response.json()).text ?? '').trim()
}

function transcribe(audioPath, dir) {
  const local = process.env.WHISPER_CLI_PATH && process.env.WHISPER_MODEL_PATH
  if (local && existsSync(process.env.WHISPER_CLI_PATH) && existsSync(process.env.WHISPER_MODEL_PATH)) {
    return transcribeLocally(audioPath, dir)
  }
  if (process.env.WHISPER_API_TOKEN) return transcribeWithLemonFox(audioPath)
  throw new Error('Set WHISPER_CLI_PATH and WHISPER_MODEL_PATH, or WHISPER_API_TOKEN.')
}

const column = target.startsWith('btl_') ? 'id' : 'slug'
const { data: battle, error } = await supabase
  .from('battles')
  .select('id, name, status, youtube_video_urls')
  .eq(column, target)
  .maybeSingle()
if (error) throw error
if (!battle) {
  console.error(`No battle with ${column} ${target}`)
  process.exit(1)
}
if (battle.status !== 'EMPTY' && !force) {
  console.error(`${battle.name} is ${battle.status}; pass --force to overwrite its verse`)
  process.exit(1)
}

const dir = mkdtempSync(join(tmpdir(), 'battlerapph-verse-'))
try {
  const parts = []
  for (const [index, url] of battle.youtube_video_urls.entries()) {
    console.log(`downloading ${url}`)
    const audio = await downloadAudio(url, dir, index + 1)
    console.log('transcribing')
    const text = await transcribe(audio, dir)
    if (text) parts.push(text.replace(/\./g, ''))
  }
  if (parts.length === 0) {
    console.error('Whisper returned nothing')
    process.exit(1)
  }
  const { error: updateError } = await supabase.from('battles').update({ verse: parts.join(' '), status: 'IN_PROGRESS' }).eq('id', battle.id)
  if (updateError) throw updateError
  console.log(`saved a draft verse for ${battle.name}`)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
