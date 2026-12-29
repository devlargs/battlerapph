export const ACCOUNT_BLOCKED_KEY = 'account_blocked';
export const ACCOUNT_BLOCKED_MESSAGE = 'This account has been blocked.';
export const ACCOUNT_BLOCKED_AUTH_CODE = 'user_banned';

export interface ReadableResponse {
  status: number;
  clone(): { json(): Promise<unknown> };
}

export async function isAccountBlockedResponse(response: ReadableResponse): Promise<boolean> {
  if (response.status !== 403) return false;
  try {
    const body = (await response.clone().json()) as { message?: unknown } | null;
    return typeof body?.message === 'string' && body.message.startsWith(`${ACCOUNT_BLOCKED_KEY}:`);
  } catch {
    return false;
  }
}
