import type { LyricLine } from './types'

const SIDE_SEPARATOR = /[/&,+]/

function nameKey(name: string): string {
  const bare = name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  return bare || name.trim().toLowerCase()
}

function memberKeys(speaker: string): string[] {
  return speaker
    .split(SIDE_SEPARATOR)
    .filter((part) => part.trim())
    .map(nameKey)
}

/** Same key for the same emcee or side, whatever the spacing or member order. */
export function speakerKey(speaker: string): string {
  const members = memberKeys(speaker)
  return members.length > 1 ? members.sort().join('/') : nameKey(speaker)
}

/**
 * Who a transcript credits its verses to: the battle's emcees, with those
 * credited together as a side ("Loonie/Abra") listed as that side instead.
 */
export function resolveBattleVoices(
  emcees: string[],
  lines: Pick<LyricLine, 'speaker'>[],
): string[] {
  const emceeKeys = new Set(emcees.map(speakerKey))
  const spoken = new Map<string, string>()
  for (const { speaker } of lines) {
    const key = speakerKey(speaker)
    if (!spoken.has(key)) spoken.set(key, speaker.trim())
  }

  const sides = [...spoken]
    .filter(([key]) => !emceeKeys.has(key))
    .map(([, name]) => ({ name, members: new Set(memberKeys(name)) }))
    .filter(
      ({ members }) =>
        members.size > 1 && [...members].every((member) => emceeKeys.has(member)),
    )

  const voices = new Set<string>()
  for (const emcee of emcees) {
    const key = speakerKey(emcee)
    const own = sides.filter(({ members }) => members.has(key))
    own.forEach(({ name }) => voices.add(name))
    if (own.length === 0 || spoken.has(key)) voices.add(emcee)
  }
  return [...voices]
}

export type VoiceOutcome = 'won' | 'lost'

/** Result of each voice, or all null when the winners do not single out a side. */
export function resolveVoiceOutcomes(
  voices: string[],
  winners: string[],
): (VoiceOutcome | null)[] {
  const winnerKeys = new Set(winners.map(speakerKey))
  const won = voices.map(
    (voice) =>
      winnerKeys.has(speakerKey(voice)) ||
      memberKeys(voice).every((member) => winnerKeys.has(member)),
  )
  const isDecided = won.includes(true) && won.includes(false)
  return won.map((isWinner) => {
    if (!isDecided) return null
    return isWinner ? 'won' : 'lost'
  })
}
