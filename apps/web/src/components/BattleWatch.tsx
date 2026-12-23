import { Link, useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'

import { WatchLyricsSidebar } from '#/components/watch-sidebar/LyricsSidebar'
import { useBattleDetail } from '#/hooks/use-battle-detail'
import { useYoutubePlayer } from '#/hooks/use-youtube-player'
import {
  DataError,
  mapBattleDetailToLyricsData,
  mapBattleDetailToWatchContext,
} from '@battlerapph/data'

import '#/styles/watch-sidebar.css'

interface BattleWatchProps {
  battleId: string
  initialTimestamp?: number
}

export default function BattleWatch({ battleId, initialTimestamp }: BattleWatchProps) {
  const { data: apiBattle, viewModel, isLoading, isError, error } = useBattleDetail(battleId)

  const errorMessage =
    error instanceof DataError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load battle'

  if (isLoading) {
    return (
      <div className="label flex h-full w-full items-center justify-center gap-2 bg-bg-inset text-fg-subtle">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Loading watch mode…
      </div>
    )
  }

  if (isError || !apiBattle || !viewModel) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-bg-inset px-6 text-center">
        <p className="max-w-measure font-display text-2xl font-bold uppercase leading-tight text-fg">{errorMessage}</p>
        <Link
          to="/battles/$battleId"
          params={{ battleId }}
          className="inline-flex min-h-11 items-center whitespace-nowrap bg-fg px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg-inverse transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
        >
          Back to battle
        </Link>
      </div>
    )
  }

  const lyricsData =
    viewModel.lyricsData ?? mapBattleDetailToLyricsData(apiBattle)

  if (!lyricsData?.video.lines.length) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-bg-inset px-6 text-center">
        <p className="font-display text-2xl font-bold uppercase leading-tight text-fg">
          No synced lyrics for watch mode yet.
        </p>
        <Link
          to="/battles/$battleId"
          params={{ battleId }}
          className="inline-flex min-h-11 items-center whitespace-nowrap bg-fg px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg-inverse transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
        >
          Back to battle
        </Link>
      </div>
    )
  }

  return (
    <BattleWatchPlayer
      battleId={battleId}
      lyricsData={lyricsData}
      context={mapBattleDetailToWatchContext(apiBattle)}
      videoId={viewModel.battle.videoId}
      initialTimestamp={initialTimestamp}
    />
  )
}

function BattleWatchPlayer({
  battleId,
  lyricsData,
  context,
  videoId,
  initialTimestamp,
}: {
  battleId: string
  lyricsData: NonNullable<ReturnType<typeof mapBattleDetailToLyricsData>>
  context: ReturnType<typeof mapBattleDetailToWatchContext>
  videoId: string
  initialTimestamp?: number
}) {
  const navigate = useNavigate()
  const player = useYoutubePlayer(videoId, initialTimestamp)
  if (!videoId) {
    return (
      <div className="label flex h-full w-full items-center justify-center bg-bg-inset text-fg-subtle">
        No YouTube video linked
      </div>
    )
  }

  const videoSlot = (
    <div className="battlerap-watch-video relative aspect-video max-h-[42dvh] w-full overflow-hidden bg-bg-inset md:aspect-auto md:max-h-none md:h-full md:min-h-0">
      <div
        id={player.containerId}
        className="absolute inset-0 h-full w-full [&_iframe]:h-full [&_iframe]:w-full"
      />
      {!player.isReady ? (
        <div className="label absolute inset-0 flex items-center justify-center bg-bg-inset text-fg-subtle">
          Loading video…
        </div>
      ) : null}
    </div>
  )

  return (
    <div
      id="battlerap-watch-root"
      className="battlerap-watch-layout h-full min-h-0 w-full flex-1 overflow-hidden bg-bg-inset"
    >
      <WatchLyricsSidebar
        video={lyricsData.video}
        context={context}
        videoSlot={videoSlot}
        onBack={() => {
          void navigate({ to: '/battles/$battleId', params: { battleId } })
        }}
        onSeek={player.seekTo}
        getCurrentTime={player.getCurrentTime}
        subscribeToTimeUpdates={player.subscribeToTimeUpdates}
        isVideoPlaying={player.isPlaying}
        initialTimestamp={initialTimestamp}
      />
    </div>
  )
}
