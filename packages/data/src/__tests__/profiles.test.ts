import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DataError, configureData, fetchOwnProfile, updateHideResults, updateShowFeedback } from '../index'

const row = {
  id: 'user-1',
  email: 'fan@example.com',
  username: 'fan123',
  first_name: 'Ana',
  last_name: null,
  image: null,
  role: 'user',
  signed_in_via: 'GOOGLE',
  hide_results: true,
  show_feedback: true,
}

const maybeSingle = vi.fn()
const updateEq = vi.fn()
const update = vi.fn((_values: object) => ({ eq: updateEq }))
const getSession = vi.fn()

beforeEach(() => {
  maybeSingle.mockReset()
  updateEq.mockReset()
  update.mockClear()
  getSession.mockReset()
  configureData({
    getClient: () =>
      ({
        from: () => ({
          select: () => ({ eq: () => ({ maybeSingle }) }),
          update,
        }),
        auth: { getSession },
      }) as never,
  })
})

describe('fetchOwnProfile', () => {
  it('maps hide_results to hideResults', async () => {
    maybeSingle.mockResolvedValue({ data: row, error: null })
    const profile = await fetchOwnProfile('user-1')
    expect(profile).toMatchObject({ _id: 'user-1', lastName: '', signedInVia: 'GOOGLE', hideResults: true, showFeedback: true })
  })

  it('treats a missing hide_results as off', async () => {
    maybeSingle.mockResolvedValue({ data: { ...row, hide_results: null }, error: null })
    expect((await fetchOwnProfile('user-1'))?.hideResults).toBe(false)
  })
})

describe('updateShowFeedback', () => {
  it('updates the signed-in user only', async () => {
    getSession.mockResolvedValue({ data: { session: { user: { id: 'user-1' } } } })
    updateEq.mockResolvedValue({ error: null })

    await updateShowFeedback(false)

    expect(update).toHaveBeenCalledWith({ show_feedback: false })
    expect(updateEq).toHaveBeenCalledWith('id', 'user-1')
  })
})

describe('updateHideResults', () => {
  it('updates the signed-in user only', async () => {
    getSession.mockResolvedValue({ data: { session: { user: { id: 'user-1' } } } })
    updateEq.mockResolvedValue({ error: null })

    await updateHideResults(true)

    expect(update).toHaveBeenCalledWith({ hide_results: true })
    expect(updateEq).toHaveBeenCalledWith('id', 'user-1')
  })

  it('refuses without a session', async () => {
    getSession.mockResolvedValue({ data: { session: null } })
    await expect(updateHideResults(true)).rejects.toBeInstanceOf(DataError)
    expect(update).not.toHaveBeenCalled()
  })
})
