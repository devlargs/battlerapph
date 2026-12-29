import { lastUpdatedByQueryOptions } from '@battlerapph/data'

import { UserLink } from '#/components/ui/UserLink'
import { isSupabaseConfigured } from '#/config/supabase'
import { useInView } from '#/hooks/use-in-view'
import { useApiQuery } from '#/utils/query-helpers'

export function LastUpdatedBy({ recordId }: { recordId: string }) {
  const { ref, inView } = useInView<HTMLDivElement>('400px 0px')
  const { data: username } = useApiQuery({
    ...lastUpdatedByQueryOptions(recordId),
    enabled: inView && isSupabaseConfigured(),
  })

  return (
    <div ref={ref} className="shell mt-10 min-h-11">
      {username ? (
        <p className="flex min-h-11 flex-wrap items-center gap-x-1.5 border-t border-line text-sm text-fg-muted">
          Last updated by:
          <UserLink
            username={username}
            className="wiki inline-flex min-h-11 min-w-0 items-center font-semibold text-fg [overflow-wrap:anywhere]"
          />
        </p>
      ) : null}
    </div>
  )
}
