import { createFileRoute } from '@tanstack/react-router'
import BattleDetail from '#/components/BattleDetail'
import { useAppNavigate } from '#/hooks/use-app-navigate'
import { validateTimestampSearch } from '#/lib/watch-search'

export const Route = createFileRoute('/_app/battles/$battleId/')({
  validateSearch: validateTimestampSearch,
  component: BattleDetailPage,
})

function BattleDetailPage() {
  const { battleId } = Route.useParams()
  const { t: initialTimestamp } = Route.useSearch()
  const onNavigate = useAppNavigate()

  return (
    <BattleDetail
      battleId={battleId}
      onNavigate={onNavigate}
      initialTimestamp={initialTimestamp}
    />
  )
}
