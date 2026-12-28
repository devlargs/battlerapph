// Checks supabase/config.toml auth settings that guard against scripted sign-ups
// (issue #15). The hosted project must match: push changes with `supabase config push`.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const CONFIG = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../supabase/supabase/config.toml'), 'utf8')

// The value of `key` in the `[section]` table (not its sub-tables).
function setting(section, key) {
  const lines = CONFIG.split(/\r?\n/)
  const start = lines.findIndex((line) => line.trim() === `[${section}]`)
  if (start === -1) throw new Error(`[${section}] is missing from config.toml`)
  for (const line of lines.slice(start + 1)) {
    if (/^\s*\[/.test(line)) break
    const match = line.match(new RegExp(`^\\s*${key}\\s*=\\s*([^#]+)`))
    if (match) return match[1].trim()
  }
  throw new Error(`${key} is missing from [${section}] in config.toml`)
}

export default async ({ check }) => {
  await check('auth rejects passwords shorter than 8 characters (issue #15)', () => {
    const minimum = Number(setting('auth', 'minimum_password_length'))
    if (!(minimum >= 8)) throw new Error(`minimum_password_length is ${minimum}, expected at least 8`)
  })

  await check('auth keeps anonymous sign-ins off', () => {
    if (setting('auth', 'enable_anonymous_sign_ins') !== 'false') throw new Error('enable_anonymous_sign_ins must be false')
  })

  await check('a new email account is signed in at once, with no confirmation email', () => {
    if (setting('auth.email', 'enable_confirmations') !== 'false') throw new Error('enable_confirmations must be false')
  })
}
