import { createFileRoute } from '@tanstack/react-router'
import BattleWatch from '#/components/BattleWatch'

type WatchSearch = {
  t?: string
}

export const Route = createFileRoute('/_app/battles/$battleId/watch')({
  validateSearch: (search: Record<string, unknown>): WatchSearch => ({
    t: typeof search.t === 'string' ? search.t : undefined,
  }),
  component: BattleWatchPage,
})

function BattleWatchPage() {
  const { battleId } = Route.useParams()
  const { t } = Route.useSearch()
  const initialTimestamp = t ? Number.parseInt(t, 10) : undefined

  return (
    <BattleWatch
      battleId={battleId}
      initialTimestamp={
        initialTimestamp !== undefined && !Number.isNaN(initialTimestamp)
          ? initialTimestamp
          : undefined
      }
    />
  )
}
