export const ANNOTATION_BODY_MAX_LENGTH = 1000

export type AnnotationWriteFailure =
  | 'unauthorized'
  | 'network_error'
  | 'validation_error'
  | 'rate_limited'
  | 'limit_reached'

export function annotationWriteFailure(error: {
  code?: string
  message?: string
}): AnnotationWriteFailure {
  const message = error.message ?? ''
  if (error.code === '42501') return 'unauthorized'
  if (error.code === '54000') {
    return message.includes('annotation_total_limit') ? 'limit_reached' : 'rate_limited'
  }
  if (error.code === '23514' || error.code === '23503') return 'validation_error'
  return 'network_error'
}
