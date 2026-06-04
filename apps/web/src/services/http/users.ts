import { requestApi } from '#/utils/requestApi'
import type { AuthUser } from '#/store/useAuthStore'

export interface GetUserByIdParams {
  id: string
}

export type UserProfile = Pick<
  AuthUser,
  | '_id'
  | 'firstName'
  | 'lastName'
  | 'emailAddress'
  | 'username'
  | 'image'
  | 'imageBlurHash'
  | 'role'
  | 'signedInVia'
>

export interface GetUserByIdResponse {
  user: UserProfile
}

export async function getUserById({
  id,
}: GetUserByIdParams): Promise<GetUserByIdResponse> {
  const data = await requestApi<UserProfile>(`/user/${id}`, {
    method: 'GET',
    withAuth: true,
  })
  return { user: data }
}
