import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/battles/$battleId')({
  component: BattleIdLayout,
})

function BattleIdLayout() {
  return <Outlet />
}
