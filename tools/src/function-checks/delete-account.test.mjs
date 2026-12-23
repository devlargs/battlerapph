// Self-service account deletion: the rules the delete-account function applies
// before it removes anyone. Node imports the function's pure helper module
// directly (type stripping), so the rules are tested as written.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { staffRefused, usernameConfirmed } from '../../../supabase/supabase/functions/delete-account/rules.ts'

test('staff roles are refused, plain users are not', () => {
  assert.equal(staffRefused('admin'), true)
  assert.equal(staffRefused('superadmin'), true)
  assert.equal(staffRefused('user'), false)
  assert.equal(staffRefused(null), false)
})

test('the typed username must match exactly', () => {
  assert.equal(usernameConfirmed('fan123', 'fan123'), true)
  assert.equal(usernameConfirmed('Fan123', 'fan123'), false, 'case matters')
  assert.equal(usernameConfirmed(' fan123', 'fan123'), false, 'no trimming')
  assert.equal(usernameConfirmed('fan12', 'fan123'), false, 'prefix is not enough')
})

test('an empty or missing confirmation never matches', () => {
  assert.equal(usernameConfirmed('', ''), false)
  assert.equal(usernameConfirmed(undefined, 'fan123'), false)
  assert.equal(usernameConfirmed(null, 'fan123'), false)
  assert.equal(usernameConfirmed(42, 'fan123'), false)
})
