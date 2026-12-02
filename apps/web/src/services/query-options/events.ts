import { queryOptions } from '@tanstack/react-query'

import { fetchEventBySlugOrId } from '#/services/supabase/events'
import { apiQueryDefaults } from '#/services/query-options/defaults'

export function eventDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event', slugOrId],
    queryFn: () => fetchEventBySlugOrId(slugOrId),
  })
}
