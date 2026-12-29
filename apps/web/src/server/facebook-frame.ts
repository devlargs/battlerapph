import { isFullFacebookCard, socialView } from '#/lib/social-embed'

const FACEBOOK_TIMEOUT_MS = 4000

function answer(framed: boolean, cacheControl: string) {
  return Response.json({ framed }, { headers: { 'cache-control': cacheControl } })
}

export async function facebookFrameResponse(request: Request): Promise<Response> {
  const page = new URL(request.url).searchParams.get('page') ?? ''
  const embed = socialView(page)?.embed
  if (!embed?.framedOnlyWithFullCard) {
    return new Response(null, { status: 400, headers: { 'cache-control': 'no-store' } })
  }

  try {
    const response = await fetch(embed.src, {
      headers: { accept: 'text/html' },
      redirect: 'error',
      signal: AbortSignal.timeout(FACEBOOK_TIMEOUT_MS),
    })
    if (!response.ok) return answer(false, 'no-store')
    return answer(isFullFacebookCard(await response.text()), 'public, max-age=86400')
  } catch {
    return answer(false, 'no-store')
  }
}
