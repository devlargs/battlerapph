import { requestApi } from '#/utils/requestApi'

export interface LoginWithGoogleParams {
  idToken: string
}

export interface LoginWithGoogleResponse {
  token: string
}

export async function loginWithGoogle(
  data: LoginWithGoogleParams,
): Promise<LoginWithGoogleResponse> {
  return requestApi<LoginWithGoogleResponse, LoginWithGoogleParams>(
    '/auth/loginWithGoogle',
    { method: 'POST', body: data },
  )
}

export interface SignInWithGoogleParams {
  idToken: string
}

export interface SignInWithGoogleResponse {
  token: string
}

export async function signInWithGoogle(
  data: SignInWithGoogleParams,
): Promise<SignInWithGoogleResponse> {
  return requestApi<SignInWithGoogleResponse, SignInWithGoogleParams>(
    '/auth/signinWithGoogle',
    { method: 'POST', body: data },
  )
}

export interface LoginParams {
  emailAddress: string
  password: string
  captchaToken: string
}

export interface LoginResponse {
  token: string
}

export async function login(data: LoginParams): Promise<LoginResponse> {
  return requestApi<LoginResponse, LoginParams>('/auth/login', {
    method: 'POST',
    body: data,
  })
}

export interface RegisterParams {
  emailAddress: string
  username: string
  firstName: string
  lastName: string
  password: string
  confirmPassword: string
  captchaToken: string
}

export interface RegisterResponse {
  token: string
}

export async function register(data: RegisterParams): Promise<RegisterResponse> {
  return requestApi<RegisterResponse, RegisterParams>('/auth/register', {
    method: 'POST',
    body: data,
  })
}
