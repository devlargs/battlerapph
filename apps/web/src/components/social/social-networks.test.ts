import { describe, expect, it } from 'vitest'
import { heldSocialLinks } from './social-networks'

const labels = (socials: Parameters<typeof heldSocialLinks>[0]) => heldSocialLinks(socials).map(({ label }) => label)

describe('heldSocialLinks', () => {
  it('lists every network the archive holds in one order', () => {
    expect(labels({ spotify: 's', youtube: 'y', twitter: 't', instagram: 'i', facebook: 'f' })).toEqual([
      'Facebook',
      'Instagram',
      'Twitter',
      'YouTube',
      'Spotify',
    ])
  })

  it('leaves out missing and blank links', () => {
    expect(labels({ facebook: null, instagram: ' ig ', twitter: ' ' })).toEqual(['Instagram'])
    expect(heldSocialLinks({ instagram: ' ig ' })[0].href).toBe('ig')
    expect(labels(null)).toEqual([])
  })
})
