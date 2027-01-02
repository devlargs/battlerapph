import { useCallback } from 'react'
import { useLocation, useRouter } from '@tanstack/react-router'

declare module '@tanstack/react-router' {
  interface HistoryState {
    playOnArrival?: boolean
  }
}

export function usePlayOnArrival(): boolean {
  return useLocation({ select: (location) => location.state.playOnArrival === true })
}

export function useOpenBattleMoment(battleId: string) {
  const router = useRouter()

  return useCallback(
    ({
      battleKey,
      seconds,
      leftAtSeconds,
    }: {
      battleKey: string
      seconds?: number
      leftAtSeconds: number
    }) => {
      void router.navigate({
        to: '/battles/$battleId/watch',
        params: { battleId },
        search: { t: leftAtSeconds },
        replace: true,
      })
      router.history.flush()
      void router.navigate({
        to: '/battles/$battleId/watch',
        params: { battleId: battleKey },
        search: { t: seconds },
        state: { playOnArrival: true },
      })
    },
    [battleId, router],
  )
}
