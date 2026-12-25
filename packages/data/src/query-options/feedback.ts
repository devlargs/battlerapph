import { queryOptions } from '@tanstack/react-query'

import { fetchMyPendingLineCorrections } from '../queries/my-feedback'
import { apiQueryDefaults } from './defaults'

export function myPendingLineCorrectionsQueryOptions(battleId: string, userId: string | null) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['my-pending-line-corrections', battleId, userId],
    queryFn: () => fetchMyPendingLineCorrections(battleId, userId as string),
    enabled: userId !== null,
  })
}
