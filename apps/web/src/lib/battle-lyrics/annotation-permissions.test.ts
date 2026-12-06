import { describe, expect, it } from 'vitest'

import { canManageAnnotation } from './annotation-permissions'

describe('canManageAnnotation', () => {
  it('lets the author manage their annotation', () => {
    expect(canManageAnnotation({ authorId: 'u1' }, { userId: 'u1', role: 'user' })).toBe(true)
  })

  it('hides actions on another user annotation', () => {
    expect(canManageAnnotation({ authorId: 'u2' }, { userId: 'u1', role: 'user' })).toBe(false)
  })

  it('lets admins and superadmins manage any annotation', () => {
    expect(canManageAnnotation({ authorId: 'u2' }, { userId: 'u1', role: 'admin' })).toBe(true)
    expect(canManageAnnotation({ authorId: 'u2' }, { userId: 'u1', role: 'superadmin' })).toBe(true)
  })

  it('hides actions when signed out or the author is unknown', () => {
    expect(canManageAnnotation({ authorId: 'u1' }, { userId: null, role: 'admin' })).toBe(false)
    expect(canManageAnnotation({ authorId: undefined }, { userId: 'u1', role: 'user' })).toBe(false)
  })
})
