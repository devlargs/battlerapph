// Self-service account deletion. The caller's own session is the only account
// this function can touch: any user id in the body is ignored. Deleting the
// auth user cascades to the profile, its annotations and sessions; the
// profile delete trigger clears the IP address on the user's feedback, and the
// feedback's author is set empty by the foreign key.

import { deleteAvatars } from '../_shared/avatars.ts'
import { callerId, json, readBody, RequestError, serve, serviceClient } from '../_shared/http.ts'
import { staffRefused, usernameConfirmed } from './rules.ts'

serve(async (request) => {
  const service = serviceClient()
  const userId = await callerId(request, service)
  if (!userId) throw new RequestError('Sign in first.', 401)

  const { data: profile, error: profileError } = await service
    .from('profiles')
    .select('role, username')
    .eq('id', userId)
    .maybeSingle()
  if (profileError) throw profileError
  if (!profile) throw new RequestError('Sign in first.', 401)

  if (staffRefused(profile.role)) {
    return json({ error: 'account_delete_staff' }, 403)
  }

  const body = await readBody(request)
  if (!usernameConfirmed(body.username, profile.username)) {
    throw new RequestError('The username does not match your account.')
  }

  await deleteAvatars(service, userId)
  const { error } = await service.auth.admin.deleteUser(userId)
  if (error) throw new RequestError(error.message)
  return json({ success: true })
})
