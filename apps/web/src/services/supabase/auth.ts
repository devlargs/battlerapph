import { DataError, getSupabase } from '#/services/supabase/client'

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
  const { error } = await getSupabase().auth.signInWithPassword({
    email: params.emailAddress.trim(),
    password: params.password,
  })
  if (error) throw new DataError(error.message || 'Invalid credentials')
}

export async function signUp(params: SignUpParams): Promise<SignUpResult> {
  const supabase = getSupabase()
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
  const { error } = await getSupabase().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  })
  if (error) throw new DataError(error.message || 'Google sign-in failed')
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut()
  if (error) throw new DataError(error.message)
}

export function subscribeToAuth(onChange: (userId: string | null) => void): () => void {
  const supabase = getSupabase()
  let active = true

  void supabase.auth.getSession().then(({ data }) => {
    if (active) onChange(data.session?.user.id ?? null)
  })

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    onChange(session?.user.id ?? null)
  })

  return () => {
    active = false
    data.subscription.unsubscribe()
  }
}
