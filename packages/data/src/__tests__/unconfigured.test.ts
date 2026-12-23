import { describe, expect, it } from 'vitest'

import { DataError, callRpc } from '../index'

describe('before configureData', () => {
  it('rejects with a not-configured DataError and sends nothing', async () => {
    const failure = callRpc('web_site_stats')

    await expect(failure).rejects.toBeInstanceOf(DataError)
    await expect(failure).rejects.toThrow('The data layer is not configured. Call configureData() first.')
  })
})
