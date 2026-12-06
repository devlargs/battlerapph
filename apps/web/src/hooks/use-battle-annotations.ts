import { useCallback, useEffect, useState } from 'react'

import { getAnnotationsForLine } from '#/lib/battle-lyrics/annotation-segments'
import { resolvePhraseSpan } from '#/lib/battle-lyrics/annotation-span'
import type { LineAnnotation, LyricLine } from '#/lib/battle-lyrics/types'
import {
  applyAnnotationPatch,
  planAnnotationEdit,
  withoutAnnotation,
} from '#/lib/battle-lyrics/annotation-edits'
import {
  createAnnotation,
  deleteAnnotation,
  fetchBattleAnnotations,
  updateAnnotation as saveAnnotationEdit,
} from '#/services/supabase/annotations'

export type AnnotationSaveResult =
  | 'ok'
  | 'empty'
  | 'phrase_not_found'
  | 'unauthorized'
  | 'network_error'
  | 'validation_error'
  | 'rate_limited'
  | 'limit_reached'

export function useBattleAnnotations({
  lines,
  battleId,
}: {
  lines: LyricLine[]
  battleId: string
}) {
  const [annotations, setAnnotations] = useState<LineAnnotation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)

    void fetchBattleAnnotations(battleId).then((items) => {
      if (!cancelled) {
        setAnnotations(items)
        setIsLoading(false)
      }
    })

    return () => {
      cancelled = true
    }
  }, [battleId])

  const addAnnotation = useCallback(
    async (
      lineText: string,
      input: { lineId: number; phrase: string; body: string },
    ): Promise<AnnotationSaveResult> => {
      const trimmedBody = input.body.trim()
      if (!trimmedBody) return 'empty'

      const span = resolvePhraseSpan(lineText, input.phrase)
      if (!span) return 'phrase_not_found'

      const line = lines.find((entry) => entry.id === input.lineId)
      if (!line?.uid) return 'validation_error'

      const result = await createAnnotation({
        battleId,
        lineUid: line.uid,
        lineId: line.id,
        start: span.start,
        end: span.end,
        body: trimmedBody,
      })

      if (!result.ok) return result.reason

      setAnnotations((prev) => [...prev, result.annotation])
      return 'ok'
    },
    [lines, battleId],
  )

  const updateAnnotation = useCallback(
    async (
      lineText: string,
      input: { id: string; phrase: string; body: string },
    ): Promise<AnnotationSaveResult> => {
      const plan = planAnnotationEdit(lineText, input)
      if (!plan.ok) return plan.reason

      const result = await saveAnnotationEdit(plan.patch)
      if (!result.ok) return result.reason

      setAnnotations((prev) => applyAnnotationPatch(prev, plan.patch))
      return 'ok'
    },
    [],
  )

  const removeAnnotation = useCallback(
    async (id: string): Promise<AnnotationSaveResult> => {
      const result = await deleteAnnotation(id)
      if (!result.ok) return result.reason

      setAnnotations((prev) => withoutAnnotation(prev, id))
      return 'ok'
    },
    [],
  )

  const countForLine = useCallback(
    (lineId: number) => getAnnotationsForLine(annotations, lineId).length,
    [annotations],
  )

  return {
    annotations,
    isLoading,
    addAnnotation,
    updateAnnotation,
    removeAnnotation,
    countForLine,
    getForLine: (lineId: number) => getAnnotationsForLine(annotations, lineId),
  }
}
