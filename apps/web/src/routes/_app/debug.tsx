import { lazy } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'

const EnvDebug = import.meta.env.DEV
  ? lazy(() => import('#/components/EnvDebug'))
  : () => null

export const Route = createFileRoute('/_app/debug')({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound()
  },
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: EnvDebug,
})
