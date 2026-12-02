import { callRpc } from '#/services/supabase/client'
import type { ReferenceLeaderboards } from '#/services/supabase/types/leaderboards'

export async function fetchReferenceLeaderboards(
  limit = 20,
): Promise<ReferenceLeaderboards> {
  return callRpc<ReferenceLeaderboards>('web_reference_leaderboards', { p_limit: limit })
}
