import { createFileRoute, redirect } from '@tanstack/react-router'
import Maintenance from '#/components/Maintenance'
import { MAINTENANCE_MODE } from '#/config/site'

export const Route = createFileRoute('/maintenance')({
  beforeLoad: () => {
    if (!MAINTENANCE_MODE) throw redirect({ to: '/' })
  },
  head: () => ({
    meta: [
      { title: 'Down for maintenance | Battle Rap PH' },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: Maintenance,
})
