// Creating and deleting auth users for the admin console. Both need the
// service role key, which never ships to a browser. The caller must be a
// superadmin, re-checked here against profiles.role; verify_jwt only proves
// they are signed in. Role changes are a plain profiles update under RLS.

import { json, readBody, RequestError, requireRole, requireString, serve, serviceClient } from '../_shared/http.ts'

const ROLES = ['user', 'admin', 'superadmin']
const MIN_PASSWORD_LENGTH = 8

serve(async (request) => {
  const service = serviceClient()
  const callerId = await requireRole(request, service, ['superadmin'])
  const body = await readBody(request)
  const action = requireString(body, 'action', 20)

  if (action === 'create') {
    const email = requireString(body, 'email', 320).toLowerCase()
    const password = requireString(body, 'password', 200)
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new RequestError(`The password needs at least ${MIN_PASSWORD_LENGTH} characters.`)
    }
    const role = requireString(body, 'role', 20)
    if (!ROLES.includes(role)) throw new RequestError(`\`role\` must be one of ${ROLES.join(', ')}.`)
    const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : ''
    const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : ''

    const { data, error } = await service.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { first_name: firstName, last_name: lastName },
    })
    if (error) throw new RequestError(error.message)
    const userId = data.user.id
    if (role !== 'user') {
      const { error: roleError } = await service.from('profiles').update({ role }).eq('id', userId)
      if (roleError) {
        await service.auth.admin.deleteUser(userId)
        throw roleError
      }
    }
    return json({ user: { id: userId } })
  }

  if (action === 'delete') {
    const userId = requireString(body, 'userId', 100)
    if (userId === callerId) throw new RequestError('You cannot delete your own account here.')
    const { error } = await service.auth.admin.deleteUser(userId)
    if (error) throw new RequestError(error.message)
    return json({ success: true })
  }

  throw new RequestError('`action` must be create or delete.')
})
