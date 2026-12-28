export function getActiveLineIndex(
  lines: { timestamp: number }[],
  currentTime: number,
): number | null {
  let active: number | null = null

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].timestamp <= currentTime) {
      active = i
    } else {
      break
    }
  }

  return active
}

export function getSpeakerLabel(speaker: string): string {
  if (speaker === 'UNKNOWN' || speaker === 'Unassigned') {
    return ''
  }
  return speaker.replace('SPEAKER ', 'MC ')
}
