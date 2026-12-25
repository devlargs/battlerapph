export interface PendingSeek {
  seconds: number
  startedAt: number
}

const ARRIVAL_WINDOW_SECONDS = 2
const MAX_HOLD_MS = 3000
const PLAYER_PLAYING = 1
const PLAYER_PAUSED = 2

export function isSeekSettled(
  seek: PendingSeek,
  reported: { time: number; playerState: number | undefined; now: number },
): boolean {
  const hasArrived =
    reported.time >= seek.seconds &&
    reported.time <= seek.seconds + ARRIVAL_WINDOW_SECONDS
  if (hasArrived) return true

  const isSteady =
    reported.playerState === PLAYER_PLAYING || reported.playerState === PLAYER_PAUSED
  return isSteady && reported.now - seek.startedAt >= MAX_HOLD_MS
}
