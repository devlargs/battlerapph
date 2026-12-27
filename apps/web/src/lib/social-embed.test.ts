import { describe, expect, it } from 'vitest'
import { socialEmbed } from './social-embed'

function facebookHref(address: string) {
  const embed = socialEmbed(address)
  return embed && new URL(embed.src).searchParams.get('href')
}

describe('socialEmbed', () => {
  it.each([
    ['https://www.facebook.com/SirDeoTv/', 'https://www.facebook.com/SirDeoTv'],
    ['https://www.facebook.com/profile.php?id=100013203911445', 'https://www.facebook.com/profile.php?id=100013203911445'],
    ['https://www.facebook.com/people/Badang-Official-01/61586525736219/#', 'https://www.facebook.com/profile.php?id=61586525736219'],
    ['https://www.facebook.com/p/Ozarugami-61590139455625/', 'https://www.facebook.com/p/Ozarugami-61590139455625'],
  ])('shows the Facebook page %s', (address, page) => {
    expect(facebookHref(address)).toBe(page)
  })

  it('asks Facebook for a page as wide as the frame', () => {
    const embed = socialEmbed('https://www.facebook.com/SirDeoTv/', 375)
    expect(embed && new URL(embed.src).searchParams.get('width')).toBe('375')
  })

  it.each([
    ['https://www.instagram.com/zaito_official/?hl=en', 'https://www.instagram.com/zaito_official/embed/'],
    ['https://www.instagram.com/shadow.ungo', 'https://www.instagram.com/shadow.ungo/embed/'],
    ['https://open.spotify.com/artist/2y11QpZfcgSbpDQrsGi1ZP', 'https://open.spotify.com/embed/artist/2y11QpZfcgSbpDQrsGi1ZP'],
    [
      'https://www.youtube.com/channel/UCK0274wMtFPGlJY3goJBi5A',
      'https://www.youtube-nocookie.com/embed/videoseries?list=UUK0274wMtFPGlJY3goJBi5A',
    ],
    ['https://www.youtube.com/user/delloinks', 'https://www.youtube-nocookie.com/embed?listType=user_uploads&list=delloinks'],
  ])('shows %s', (address, src) => {
    expect(socialEmbed(address)?.src).toBe(src)
  })

  it.each([
    'https://twitter.com/jonprotege',
    'https://www.x.com/FlipTop_Battles',
    'https://www.youtube.com/@KuyaPams',
    'https://www.youtube.com/c/TatzMaven',
    'https://www.youtube.com/loonieverse',
    'https://www.facebook.com/share/16cmptPtpd/',
    'https://www.facebook.com/',
    'https://www.instagram.com/p/abc123/',
    'https://facebook.com.example.org/page',
    'javascript:alert(1)',
    'not an address',
  ])('leaves %s to a new tab', (address) => {
    expect(socialEmbed(address)).toBeNull()
  })
})
