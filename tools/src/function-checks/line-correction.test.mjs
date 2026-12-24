// Lyric line corrections: the submit function's rules for 'verse' feedback.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  findStoredLine,
  lineStillMatches,
  parseLineCorrection,
  sameLine,
} from '../../../supabase/supabase/functions/submit/line-correction.ts'

const content = (value) => JSON.stringify(value)
const valid = { lineId: 3, lineUid: 'u3', original: 'Mali ang linya', suggested: '  Tama ang linya ' }

test('a valid correction is parsed with the suggestion trimmed', () => {
  assert.deepEqual(parseLineCorrection(content(valid)), { ...valid, suggested: 'Tama ang linya' })
})

test('a missing uid becomes null', () => {
  const parsed = parseLineCorrection(content({ ...valid, lineUid: undefined }))
  assert.equal(parsed.lineUid, null)
})

test('malformed, empty, unchanged and too long corrections are refused', () => {
  for (const bad of [
    'not json',
    content([]),
    content({ ...valid, lineId: '3' }),
    content({ ...valid, lineId: 1.5 }),
    content({ ...valid, original: 4 }),
    content({ ...valid, suggested: '   ' }),
    content({ ...valid, suggested: ' Mali ang linya ' }),
    content({ ...valid, suggested: 'x'.repeat(1001) }),
  ]) {
    assert.equal(typeof parseLineCorrection(bad), 'string', bad.slice(0, 40))
  }
})

test('the stored line is found by uid, or by id when there is no uid', () => {
  const verses = [
    { id: 3, uid: 'other', text: 'Mali ang linya' },
    { id: 9, uid: 'u3', text: 'Mali ang linya' },
  ]
  const withUid = parseLineCorrection(content(valid))
  const withoutUid = parseLineCorrection(content({ ...valid, lineUid: null }))
  assert.equal(findStoredLine(verses, withUid).id, 9)
  assert.equal(findStoredLine(verses, withoutUid).uid, 'other')
  assert.equal(findStoredLine(null, withUid), null)
})

test('a line whose text changed no longer matches', () => {
  const correction = parseLineCorrection(content(valid))
  assert.equal(lineStillMatches([{ id: 3, uid: 'u3', text: 'Mali ang linya' }], correction), true)
  assert.equal(lineStillMatches([{ id: 3, uid: 'u3', text: 'Na-edit na' }], correction), false)
  assert.equal(lineStillMatches([], correction), false)
})

test('a pending correction of the same line is recognised', () => {
  const correction = parseLineCorrection(content(valid))
  assert.equal(sameLine(content({ lineId: 3, lineUid: 'u3' }), correction), true)
  assert.equal(sameLine(content({ lineId: 4, lineUid: 'u4' }), correction), false)
  assert.equal(sameLine('garbage', correction), false)
})
