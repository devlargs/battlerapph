import { Link, useNavigate } from '@tanstack/react-router'

import { WatchLyricsSidebar } from '#/components/watch-sidebar/LyricsSidebar'
import { WatchLoadingFrame } from '#/components/watch-sidebar/WatchLoadingFrame'
import { useOpenBattleMoment, usePlayOnArrival } from '#/hooks/watch/use-battle-moment'
import { useYoutubePlayer } from '#/hooks/use-youtube-player'
import { useHideResults } from '#/hooks/use-hide-results'
import type { WatchFrame } from '#/lib/watch-frame'
import { useArchiveQuery } from '#/utils/query-helpers'
import {
  battleDetailQueryOptions,
  mapBattleDetailToLyricsData,
  mapBattleDetailToWatchContext,
  resolveBattleYoutubeId,
  resolveVoiceOutcomes,
} from '@battlerapph/data'

import '#/styles/watch-sidebar.css'

interface BattleWatchProps {
  battleId: string
  frame: WatchFrame
  initialTimestamp?: number
}

export default function BattleWatch({ battleId, frame, initialTimestamp }: BattleWatchProps) {
  const { data: apiBattle, isLoading, isError } = useArchiveQuery(
    battleDetailQueryOptions(battleId),
  )

  const { hideResults } = useHideResults()

  if (isLoading) return <WatchLoadingFrame frame={frame} />

  if (isError || !apiBattle) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-bg-inset px-6 text-center">
        <p className="max-w-measure font-display text-2xl font-bold uppercase leading-tight text-fg">
          The lyrics didn’t load. Check your connection and try again.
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

  const videoId = resolveBattleYoutubeId(apiBattle)
  const lyricsData = mapBattleDetailToLyricsData(apiBattle)

  if (!videoId || !lyricsData?.video.lines.length) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-bg-inset px-6 text-center">
        <p className="font-display text-2xl font-bold uppercase leading-tight text-fg">
          {videoId ? 'No synced lyrics for watch mode yet.' : 'No video yet'}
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

  const visibleWinners = hideResults
    ? []
    : (apiBattle.winners ?? []).map((winner) => winner.alias)

  return (
    <BattleWatchPlayer
      key={apiBattle._id}
      battleId={battleId}
      lyricsData={lyricsData}
      voiceOutcomes={resolveVoiceOutcomes(lyricsData.video.artists, visibleWinners)}
      context={mapBattleDetailToWatchContext(apiBattle)}
      videoId={videoId}
      initialTimestamp={initialTimestamp}
    />
  )
}

function BattleWatchPlayer({
  battleId,
  lyricsData,
  voiceOutcomes,
  context,
  videoId,
  initialTimestamp,
}: {
  battleId: string
  lyricsData: NonNullable<ReturnType<typeof mapBattleDetailToLyricsData>>
  voiceOutcomes: ReturnType<typeof resolveVoiceOutcomes>
  context: ReturnType<typeof mapBattleDetailToWatchContext>
  videoId: string
  initialTimestamp?: number
}) {
  const navigate = useNavigate()
  const playOnArrival = usePlayOnArrival()
  const player = useYoutubePlayer(videoId, initialTimestamp, playOnArrival)
  const openBattleMoment = useOpenBattleMoment(battleId)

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
        voiceOutcomes={voiceOutcomes}
        context={context}
        videoSlot={videoSlot}
        onBack={() => {
          void navigate({ to: '/battles/$battleId', params: { battleId } })
        }}
        onSeek={player.seekTo}
        onOpenBattle={(battleKey, seconds) => {
          player.pause()
          openBattleMoment({ battleKey, seconds, leftAtSeconds: player.getCurrentTime() })
        }}
        getCurrentTime={player.getCurrentTime}
        subscribeToTimeUpdates={player.subscribeToTimeUpdates}
        isVideoPlaying={player.isPlaying}
        initialTimestamp={initialTimestamp}
      />
    </div>
  )
}
