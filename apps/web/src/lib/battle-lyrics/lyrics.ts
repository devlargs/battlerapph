export function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function getActiveLineIndex(
  lines: { timestamp: number }[],
  currentTime: number,
): number {
  let active = 0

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
