import { Duplex } from 'node:stream'
import { constants, createBrotliCompress, createGzip } from 'node:zlib'
import { defineMiddleware } from 'nitro/h3'
import {
  type ContentEncoding,
  isCompressibleType,
  MIN_COMPRESSIBLE_BYTES,
  negotiateEncoding,
} from '../lib/content-encoding'

const BROTLI_QUALITY = 5
const GZIP_LEVEL = 6

function createEncoder(encoding: ContentEncoding) {
  const transform =
    encoding === 'br'
      ? createBrotliCompress({
          params: {
            [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
            [constants.BROTLI_PARAM_QUALITY]: BROTLI_QUALITY,
          },
        })
      : createGzip({ level: GZIP_LEVEL })
  return Duplex.toWeb(transform) as unknown as ReadableWritablePair<
    Uint8Array,
    Uint8Array
  >
}

function appendVary(headers: Headers) {
  const vary = headers.get('vary')
  if (!vary) return headers.set('vary', 'Accept-Encoding')
  if (vary.trim() === '*' || /(^|,)\s*accept-encoding\s*(,|$)/i.test(vary))
    return
  headers.set('vary', `${vary}, Accept-Encoding`)
}

function isTooSmall(headers: Headers) {
  const length = headers.get('content-length')
  return length !== null && Number(length) < MIN_COMPRESSIBLE_BYTES
}

function compress(
  response: Response,
  acceptEncoding: string | null,
  isHead: boolean,
) {
  const headers = response.headers
  if (
    (!response.body && !isHead) ||
    response.status === 204 ||
    response.status === 206 ||
    response.status === 304 ||
    headers.has('content-encoding') ||
    !isCompressibleType(headers.get('content-type')) ||
    /\bno-transform\b/i.test(headers.get('cache-control') ?? '')
  )
    return response

  const varied = new Headers(headers)
  appendVary(varied)
  const encoding = negotiateEncoding(acceptEncoding)
  if (!encoding || isTooSmall(headers)) {
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: varied,
    })
  }

  varied.set('content-encoding', encoding)
  varied.delete('content-length')
  const etag = varied.get('etag')
  if (etag && !etag.startsWith('W/')) varied.set('etag', `W/${etag}`)
  if (isHead || !response.body) {
    void response.body?.cancel()
    return new Response(null, {
      status: response.status,
      statusText: response.statusText,
      headers: varied,
    })
  }
  return new Response(response.body.pipeThrough(createEncoder(encoding)), {
    status: response.status,
    statusText: response.statusText,
    headers: varied,
  })
}

export default defineMiddleware(async (event, next) => {
  const isHead = event.req.method === 'HEAD'
  const acceptEncoding = event.req.headers.get('accept-encoding')
  const result = await next()
  if (!(result instanceof Response)) return result
  return compress(result, acceptEncoding, isHead)
})
