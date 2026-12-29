import { ACCOUNT_BLOCKED_AUTH_CODE, ACCOUNT_BLOCKED_MESSAGE } from '@battlerapph/utils'

import { DataError, client } from '../client'

export type SignInParams = {
  emailAddress: string
  password: string
}

export type SignUpParams = {
  emailAddress: string
  username: string
  firstName: string
  lastName: string
  password: string
}

export type SignUpResult = {
  usernameTaken: boolean
}

const UNIQUE_VIOLATION = '23505'

export async function signInWithPassword(params: SignInParams): Promise<void> {
  const { error } = await (await client()).auth.signInWithPassword({
    email: params.emailAddress.trim(),
    password: params.password,
  })
  if (error?.code === ACCOUNT_BLOCKED_AUTH_CODE) throw new DataError(ACCOUNT_BLOCKED_MESSAGE)
  if (error) throw new DataError(error.message || 'Invalid credentials')
}

export async function signUp(params: SignUpParams): Promise<SignUpResult> {
  const supabase = await client()
  const { data, error } = await supabase.auth.signUp({
    email: params.emailAddress.trim(),
    password: params.password,
    options: {
      data: {
        first_name: params.firstName.trim(),
        last_name: params.lastName.trim(),
      },
    },
  })
  if (error) throw new DataError(error.message || 'Registration failed')

  const userId = data.user?.id
  const username = params.username.trim()
  if (!userId || !data.session || !username) return { usernameTaken: false }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ username })
    .eq('id', userId)

  return { usernameTaken: profileError?.code === UNIQUE_VIOLATION }
}

export async function signInWithGoogle(redirectTo: string): Promise<void> {
  const { error } = await (await client()).auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  })
  if (error) throw new DataError(error.message || 'Google sign-in failed')
}

export async function signInWithApple(redirectTo: string): Promise<void> {
  const { error } = await (await client()).auth.signInWithOAuth({
    provider: 'apple',
    options: { redirectTo },
  })
  if (error) throw new DataError(error.message || 'Apple sign-in failed')
}

export const WRONG_CURRENT_PASSWORD = 'That is not your current password.'

export type ChangePasswordParams = {
  emailAddress: string
  currentPassword: string
  newPassword: string
}

// The auth service does not ask for the current password, so it is checked by
// signing in with it. Signing out the other sessions also ends the one that
// check replaced.
export async function changePassword(params: ChangePasswordParams): Promise<void> {
  const { auth } = await client()
  const { error: signInError } = await auth.signInWithPassword({
    email: params.emailAddress,
    password: params.currentPassword,
  })
  if (signInError) {
    throw new DataError(signInError.code === 'invalid_credentials' ? WRONG_CURRENT_PASSWORD : signInError.message)
  }

  const { error } = await auth.updateUser({ password: params.newPassword })
  if (error) throw new DataError(error.message)
  await auth.signOut({ scope: 'others' }).catch(() => undefined)
}

export const ACCOUNT_DELETE_STAFF = 'account_delete_staff'

// The typed confirmation must equal the username exactly; an empty username
// never confirms.
export function isUsernameConfirmed(typed: string, username: string): boolean {
  return username !== '' && typed === username
}

async function functionErrorKey(error: unknown): Promise<string | null> {
  const context = (error as { context?: { json?: () => Promise<unknown> } } | null)?.context
  if (typeof context?.json !== 'function') return null
  try {
    const body = (await context.json()) as { error?: unknown }
    return typeof body.error === 'string' ? body.error : null
  } catch {
    return null
  }
}

// Deletes the signed-in account, then signs out on this device only: the auth
// user is gone, so a global sign-out has nothing left to revoke.
export async function deleteAccount(username: string): Promise<void> {
  const supabase = await client()
  const { error } = await supabase.functions.invoke('delete-account', { body: { username } })
  if (error) {
    const message = (await functionErrorKey(error)) ?? 'Could not delete your account. Please try again.'
    throw new DataError(message)
  }
  await supabase.auth.signOut({ scope: 'local' })
}

export async function signOut(): Promise<void> {
  const { error } = await (await client()).auth.signOut()
  if (error) throw new DataError(error.message)
}

export function subscribeToAuth(onChange: (userId: string | null) => void): () => void {
  let active = true
  let unsubscribe: (() => void) | null = null

  void client().then(async (supabase) => {
    if (!active) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      onChange(session?.user.id ?? null)
    })
    unsubscribe = () => data.subscription.unsubscribe()
    const { data: sessionData } = await supabase.auth.getSession()
    if (active) onChange(sessionData.session?.user.id ?? null)
  }).catch(() => {
    if (active) onChange(null)
  })

  return () => {
    active = false
    unsubscribe?.()
  }
}
