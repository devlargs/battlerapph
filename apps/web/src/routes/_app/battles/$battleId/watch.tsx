import { createFileRoute } from '@tanstack/react-router'
import BattleWatch from '#/components/BattleWatch'
import { validateTimestampSearch } from '#/lib/watch-search'

export const Route = createFileRoute('/_app/battles/$battleId/watch')({
  validateSearch: validateTimestampSearch,
  component: BattleWatchPage,
})

function BattleWatchPage() {
  const { battleId } = Route.useParams()
  const { t: initialTimestamp } = Route.useSearch()

  return (
    <BattleWatch
      battleId={battleId}
      initialTimestamp={initialTimestamp}
    />
  )
}
