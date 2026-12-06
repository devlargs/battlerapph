import { resolvePhraseSpan } from '#/lib/battle-lyrics/annotation-span'
import type { LineAnnotation } from '#/lib/battle-lyrics/types'

export type AnnotationPatch = {
  id: string
  start: number
  end: number
  body: string
}

export type AnnotationEditPlan =
  | { ok: true; patch: AnnotationPatch }
  | { ok: false; reason: 'empty' | 'phrase_not_found' }

export function planAnnotationEdit(
  lineText: string,
  input: { id: string; phrase: string; body: string },
): AnnotationEditPlan {
  const body = input.body.trim()
  if (!body) return { ok: false, reason: 'empty' }

  const span = resolvePhraseSpan(lineText, input.phrase)
  if (!span) return { ok: false, reason: 'phrase_not_found' }

  return { ok: true, patch: { id: input.id, start: span.start, end: span.end, body } }
}

export function applyAnnotationPatch(
  annotations: LineAnnotation[],
  patch: AnnotationPatch,
): LineAnnotation[] {
  return annotations.map((annotation) =>
    annotation.id === patch.id
      ? { ...annotation, start: patch.start, end: patch.end, body: patch.body }
      : annotation,
  )
}

export function withoutAnnotation(
  annotations: LineAnnotation[],
  id: string,
): LineAnnotation[] {
  return annotations.filter((annotation) => annotation.id !== id)
}
