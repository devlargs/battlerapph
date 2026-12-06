import { describe, expect, it } from 'vitest'

import { applyAnnotationPatch, planAnnotationEdit, withoutAnnotation } from './annotation-edits'
import type { LineAnnotation } from './types'

const line = 'Tugma sa tugma sa kanto'

const note = (id: string, body = 'Old'): LineAnnotation => ({
  id,
  lineId: 1,
  start: 0,
  end: 5,
  body,
  author: 'fan',
  authorId: 'u1',
  createdAt: 0,
})

describe('planAnnotationEdit', () => {
  it('resolves the phrase and trims the explanation', () => {
    expect(planAnnotationEdit(line, { id: 'a', phrase: 'KANTO', body: '  Street corner ' })).toEqual({
      ok: true,
      patch: { id: 'a', start: 18, end: 23, body: 'Street corner' },
    })
  })

  it('uses the whole line for an empty phrase', () => {
    expect(planAnnotationEdit(line, { id: 'a', phrase: ' ', body: 'x' })).toEqual({
      ok: true,
      patch: { id: 'a', start: 0, end: line.length, body: 'x' },
    })
  })

  it('refuses a blank explanation or a phrase not in the line', () => {
    expect(planAnnotationEdit(line, { id: 'a', phrase: '', body: '   ' })).toEqual({ ok: false, reason: 'empty' })
    expect(planAnnotationEdit(line, { id: 'a', phrase: 'apoy', body: 'x' })).toEqual({ ok: false, reason: 'phrase_not_found' })
  })
})

describe('applyAnnotationPatch', () => {
  it('changes only the patched annotation', () => {
    const result = applyAnnotationPatch([note('a'), note('b')], { id: 'b', start: 6, end: 8, body: 'New' })
    expect(result).toEqual([note('a'), { ...note('b'), start: 6, end: 8, body: 'New' }])
  })
})

describe('withoutAnnotation', () => {
  it('drops the deleted annotation', () => {
    expect(withoutAnnotation([note('a'), note('b')], 'a')).toEqual([note('b')])
  })
})
