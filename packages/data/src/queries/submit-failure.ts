export type FunctionFailure = { status: number | null; message: string | null }

export async function readFailure(error: unknown): Promise<FunctionFailure> {
  const context = (error as { context?: { status?: unknown; json?: () => Promise<unknown> } } | null)?.context
  if (typeof context?.status !== 'number' || typeof context.json !== 'function') return { status: null, message: null }
  try {
    const body = (await context.json()) as { error?: unknown }
    return { status: context.status, message: typeof body.error === 'string' ? body.error : null }
  } catch {
    return { status: context.status, message: null }
  }
}

export const CAPTCHA_FAILED_MESSAGE = 'Captcha check failed. Please try again.'
