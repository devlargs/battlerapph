// Emcee avatar suggestions: the submit function's rules for a picture or link.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  isPictureLink,
  MAX_PICTURE_BYTES,
  parsePicture,
} from '../../../supabase/supabase/functions/submit/picture.ts'

const base64 = (bytes) => Buffer.from(bytes).toString('base64')
const webp = [...Buffer.from('RIFF'), 1, 2, 3, 4, ...Buffer.from('WEBPVP8 ')]
const jpeg = [0xff, 0xd8, 0xff, 0xe0, 0, 0]
const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]

test('the type comes from the bytes', () => {
  for (const [bytes, type, extension] of [
    [webp, 'image/webp', 'webp'],
    [jpeg, 'image/jpeg', 'jpg'],
    [png, 'image/png', 'png'],
  ]) {
    const picture = parsePicture(base64(bytes))
    assert.equal(picture.type, type)
    assert.equal(picture.extension, extension)
    assert.deepEqual([...picture.bytes], bytes)
  }
})

test('other files, broken base64 and large pictures are refused', () => {
  for (const bad of [
    base64(Buffer.from('<svg onload="alert(1)"/>')),
    base64(Buffer.from('RIFF1234WAVE')),
    '',
    'not base64!',
    base64(Buffer.concat([Buffer.from(jpeg), Buffer.alloc(MAX_PICTURE_BYTES)])),
  ]) {
    assert.equal(typeof parsePicture(bad), 'string', bad.slice(0, 40))
  }
})

test('a picture at the limit is accepted', () => {
  const bytes = Buffer.concat([Buffer.from(jpeg), Buffer.alloc(MAX_PICTURE_BYTES - jpeg.length)])
  assert.equal(parsePicture(base64(bytes)).type, 'image/jpeg')
})

test('a link must be a https address', () => {
  assert.equal(isPictureLink('https://example.com/emcee.jpg'), true)
  for (const bad of [
    'http://example.com/a.jpg',
    'javascript:alert(1)',
    'emcee/0b9f6f0e.webp',
    'https://example.com/a b.jpg',
    `https://example.com/${'a'.repeat(2000)}`,
  ]) {
    assert.equal(isPictureLink(bad), false, bad.slice(0, 40))
  }
})
