import { fetchGraphQL } from '#/utils/fetchGraphQL'
import {
  REFERENCE_LEADERBOARDS_QUERY,
  type ReferenceLeaderboards,
} from '#/services/graphql/queries/reference-leaderboards'

export async function fetchReferenceLeaderboards(
  limit = 20,
): Promise<ReferenceLeaderboards> {
  const data = await fetchGraphQL<
    { referenceLeaderboards: ReferenceLeaderboards },
    { limit: number }
  >(REFERENCE_LEADERBOARDS_QUERY, { limit })

  return data.referenceLeaderboards
}
