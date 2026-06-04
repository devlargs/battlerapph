import { createFileRoute } from '@tanstack/react-router'
import BattleDetail from '#/components/BattleDetail'
import { useAppNavigate } from '#/hooks/use-app-navigate'

type BattleSearch = {
  t?: string
}

export const Route = createFileRoute('/_app/battles/$battleId/')({
  validateSearch: (search: Record<string, unknown>): BattleSearch => ({
    t: typeof search.t === 'string' ? search.t : undefined,
  }),
  component: BattleDetailPage,
})

function BattleDetailPage() {
  const { battleId } = Route.useParams()
  const { t } = Route.useSearch()
  const onNavigate = useAppNavigate()
  const initialTimestamp = t ? Number.parseInt(t, 10) : undefined

  return (
    <BattleDetail
      battleId={battleId}
      onNavigate={onNavigate}
      initialTimestamp={
        initialTimestamp !== undefined && !Number.isNaN(initialTimestamp)
          ? initialTimestamp
          : undefined
      }
    />
  )
}
