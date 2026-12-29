import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  changePassword,
  configureData,
  removeProfilePicture,
  updateUsername,
  uploadProfilePicture,
  USERNAME_TAKEN,
  WRONG_CURRENT_PASSWORD,
} from '../index'

const update = vi.fn()
const updateEq = vi.fn()
const bucket = { list: vi.fn(), upload: vi.fn(), remove: vi.fn(), getPublicUrl: vi.fn() }
const auth = { getSession: vi.fn(), signInWithPassword: vi.fn(), updateUser: vi.fn(), signOut: vi.fn() }

beforeEach(() => {
  vi.resetAllMocks()
  update.mockReturnValue({ eq: updateEq })
  updateEq.mockResolvedValue({ error: null })
  bucket.list.mockResolvedValue({ data: [{ name: 'old.webp' }], error: null })
  bucket.upload.mockResolvedValue({ error: null })
  bucket.remove.mockResolvedValue({ error: null })
  bucket.getPublicUrl.mockImplementation((path: string) => ({ data: { publicUrl: `https://cdn/${path}` } }))
  auth.getSession.mockResolvedValue({ data: { session: { user: { id: 'u1' } } } })
  auth.signInWithPassword.mockResolvedValue({ error: null })
  auth.updateUser.mockResolvedValue({ error: null })
  auth.signOut.mockResolvedValue({ error: null })
  configureData({ getClient: () => ({ from: () => ({ update }), storage: { from: () => bucket }, auth }) as never })
})

describe('updateUsername', () => {
  it('says when the username is taken', async () => {
    updateEq.mockResolvedValue({ error: { code: '23505', message: 'duplicate key' } })
    await expect(updateUsername('loonie')).rejects.toThrow(USERNAME_TAKEN)
  })
})

describe('uploadProfilePicture', () => {
  const picture = new Blob(['x'], { type: 'image/webp' })

  it('points the profile at the new file, then deletes the old one', async () => {
    const image = await uploadProfilePicture(picture)

    const path = bucket.upload.mock.calls[0]?.[0] as string
    expect(path).toMatch(/^u1\/\d+\.webp$/)
    expect(image).toBe(`https://cdn/${path}`)
    expect(update).toHaveBeenCalledWith({ image })
    expect(bucket.remove).toHaveBeenCalledExactlyOnceWith(['u1/old.webp'])
  })

  it('takes the new file back and keeps the old one when the profile cannot be saved', async () => {
    updateEq.mockResolvedValue({ error: { message: 'offline' } })

    await expect(uploadProfilePicture(picture)).rejects.toThrow('offline')
    expect(bucket.remove).toHaveBeenCalledExactlyOnceWith([bucket.upload.mock.calls[0]?.[0]])
  })

  it('refuses other file types before sending', async () => {
    await expect(uploadProfilePicture(new Blob(['x'], { type: 'image/svg+xml' }))).rejects.toThrow('webp, jpeg or png')
    expect(bucket.upload).not.toHaveBeenCalled()
  })
})

describe('removeProfilePicture', () => {
  it('deletes the files and clears the profile', async () => {
    await removeProfilePicture()
    expect(bucket.remove).toHaveBeenCalledWith(['u1/old.webp'])
    expect(update).toHaveBeenCalledWith({ image: null })
  })
})

describe('changePassword', () => {
  const params = { emailAddress: 'fan@example.com', currentPassword: 'old-password', newPassword: 'new-password' }

  it('checks the current password, saves the new one and signs other devices out', async () => {
    await changePassword(params)
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'fan@example.com', password: 'old-password' })
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'new-password' })
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'others' })
  })

  it('changes nothing when the current password is wrong', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: 'invalid_credentials', message: 'Invalid' } })
    await expect(changePassword(params)).rejects.toThrow(WRONG_CURRENT_PASSWORD)
    expect(auth.updateUser).not.toHaveBeenCalled()
  })
})
