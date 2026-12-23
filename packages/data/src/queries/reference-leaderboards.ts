import { callRpc } from '../client'
import type { ReferenceLeaderboards } from '../types/leaderboards'

export async function fetchReferenceLeaderboards(
  limit = 20,
): Promise<ReferenceLeaderboards> {
  return callRpc<ReferenceLeaderboards>('web_reference_leaderboards', { p_limit: limit })
}
