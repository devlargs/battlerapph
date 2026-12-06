import type { LineAnnotation } from '#/lib/battle-lyrics/types'

const ADMIN_ROLES = new Set(['admin', 'superadmin'])

export type AnnotationViewer = {
  userId: string | null
  role?: string | null
}

export function canManageAnnotation(
  annotation: Pick<LineAnnotation, 'authorId'>,
  viewer: AnnotationViewer,
): boolean {
  if (!viewer.userId) return false
  if (viewer.role && ADMIN_ROLES.has(viewer.role)) return true
  return Boolean(annotation.authorId) && annotation.authorId === viewer.userId
}
