import { Link, useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useCallback, useRef } from 'react'

import { WatchLyricsSidebar } from '#/components/watch-sidebar/LyricsSidebar'
import { useBattleDetail } from '#/hooks/use-battle-detail'
import { useYoutubePlayer } from '#/hooks/use-youtube-player'
import {
  mapBattleDetailToLyricsData,
  mapBattleDetailToWatchContext,
} from '#/lib/battle-lyrics/map-battle-lyrics'
import { GraphQLError } from '#/utils/fetchGraphQL'

import '#/styles/watch-sidebar.css'

interface BattleWatchProps {
  battleId: string
  initialTimestamp?: number
}

export default function BattleWatch({ battleId, initialTimestamp }: BattleWatchProps) {
  const { data: apiBattle, viewModel, isLoading, isError, error } = useBattleDetail(battleId)

  const errorMessage =
    error instanceof GraphQLError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load battle'

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center gap-2 bg-black text-gray-500 font-mono text-xs uppercase tracking-widest">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Loading watch mode…
      </div>
    )
  }

  if (isError || !apiBattle || !viewModel) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-black text-center">
        <p className="font-serif italic text-lg text-white">{errorMessage}</p>
        <Link
          to="/battles/$battleId"
          params={{ battleId }}
          className="px-4 py-2 bg-accent text-black text-xs font-bold uppercase tracking-widest"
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
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-black text-center px-6">
        <p className="font-mono text-xs text-gray-500 uppercase tracking-widest">
          No synced lyrics for watch mode yet.
        </p>
        <Link
          to="/battles/$battleId"
          params={{ battleId }}
          className="px-4 py-2 bg-accent text-black text-xs font-bold uppercase tracking-widest"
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
  const currentTimeRef = useRef(player.currentTime)
  currentTimeRef.current = player.currentTime

  const getCurrentTime = useCallback(() => currentTimeRef.current, [])

  if (!videoId) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-black font-mono text-xs text-gray-500 uppercase">
        No YouTube video linked
      </div>
    )
  }

  return (
    <div
      id="battlerap-watch-root"
      className="flex h-full min-h-0 w-full flex-1 overflow-hidden bg-black"
    >
      {/* Left: YouTube only — native controls, no extra chrome */}
      <div className="relative h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-black">
        <div
          id={player.containerId}
          className="absolute inset-0 h-full w-full [&_iframe]:h-full [&_iframe]:w-full"
        />
        {!player.isReady ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black font-mono text-[10px] text-gray-500 uppercase tracking-widest">
            Loading video…
          </div>
        ) : null}
      </div>

      {/* Right: chrome-extension lyrics sidebar */}
      <div className="flex h-full min-h-0 w-[min(520px,44vw)] min-w-[380px] shrink-0 overflow-hidden">
        <WatchLyricsSidebar
          video={lyricsData.video}
          youtubeId={lyricsData.youtubeId}
          context={context}
          onBack={() => {
            void navigate({ to: '/battles/$battleId', params: { battleId } })
          }}
          onSeek={player.seekTo}
          getCurrentTime={getCurrentTime}
          subscribeToTimeUpdates={player.subscribeToTimeUpdates}
        />
      </div>
    </div>
  )
}
