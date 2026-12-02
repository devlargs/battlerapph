export interface BattleYoutubePlayerControls {
  containerId: string
  isReady: boolean
}

interface BattleYoutubePlayerProps {
  player: BattleYoutubePlayerControls
}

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
