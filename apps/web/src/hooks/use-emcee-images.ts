import { useCallback } from 'react'

import { emceeImageMapQueryOptions } from '#/services/query-options/site'
import { useApiQuery } from '#/utils/query-helpers'

export function useEmceeImages() {
  const { data } = useApiQuery(emceeImageMapQueryOptions())

  return useCallback(
    (emcee: { _id: string; imageSource?: string | null }) =>
      data?.[emcee._id] ?? emcee.imageSource ?? null,
    [data],
  )
}
