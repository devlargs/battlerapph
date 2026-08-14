export interface BattleYoutubePlayerControls {
  containerId: string
  isReady: boolean
}

interface BattleYoutubePlayerProps {
  player: BattleYoutubePlayerControls
}

/**
 * The embed, and nothing else.
 *
 * This used to carry its own transport bar — scrubber, play/pause, elapsed
 * time, rewind — which simply duplicated the controls the YouTube iframe
 * already draws over the video. Seeking from the transcript is unaffected:
 * BattleDetail wires `onSeek` straight to the player hook, not through here.
 */
export function BattleYoutubePlayer({ player }: BattleYoutubePlayerProps) {
  const { containerId, isReady } = player

  return (
    <div className="keep-dark relative overflow-hidden border border-line">
      <div className="relative aspect-video w-full bg-bg-inset">
        <div id={containerId} className="absolute left-0 top-0 h-full w-full" />
        {!isReady ? (
          <div
            role="status"
            className="label absolute inset-0 flex items-center justify-center text-fg-subtle"
          >
            Loading player…
          </div>
        ) : null}
      </div>
    </div>
  )
}
