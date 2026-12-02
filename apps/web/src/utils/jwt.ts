export type JwtPayload = Record<string, unknown>

function base64UrlDecode(input: string): string {
  try {
    const base64 = input.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    )
    const binary = atob(padded)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return new TextDecoder().decode(bytes)
  } catch {
    return ''
  }
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  if (!token || token.split('.').length < 2) return null
  const payload = token.split('.')[1] as string
  const json = base64UrlDecode(payload)
  try {
    return JSON.parse(json) as JwtPayload
  } catch {
    return null
  }
}

export function getUserIdFromToken(token: string): string | null {
  const payload = decodeJwtPayload(token)
  if (!payload) return null
  const possibleKeys = ['_id', 'sub', 'userId', 'id']
  for (const key of possibleKeys) {
    const value = payload[key]
    if (typeof value === 'string' && value.length > 0) return value
  }
  return null
}
