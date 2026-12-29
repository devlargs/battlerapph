import { describe, expect, it } from 'vitest'
import { isFullFacebookCard, socialView } from './social-embed'

const socialEmbed = (address: string, frameWidth?: number) => socialView(address, frameWidth)?.embed ?? null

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
    ['https://www.fliptop.com.ph', 'https://www.fliptop.com.ph/'],
    ['http://fliptop.com.ph/news?page=2', 'https://www.fliptop.com.ph/news?page=2'],
    ['https://www.uprisingrecords.com.ph/artists/anygma', 'https://www.uprisingrecords.com.ph/artists/anygma'],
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
    'https://fliptop.com.ph.example.org/',
    'https://example.com/',
  ])('has nothing to frame for %s', (address) => {
    expect(socialEmbed(address)).toBeNull()
  })

  it.each([
    ['https://www.x.com/FlipTop_Battles', 'X', 'x.com/FlipTop_Battles'],
    ['https://twitter.com/jonprotege/', 'X', 'twitter.com/jonprotege'],
    ['https://www.youtube.com/@KuyaPams', 'YouTube', 'youtube.com/@KuyaPams'],
    ['https://www.fliptop.com.ph', 'fliptop.com.ph', 'fliptop.com.ph'],
    ['https://example.com/', 'example.com', 'example.com'],
    ['https://www.facebook.com/profile.php?id=100013203911445&sk=about', 'Facebook', 'facebook.com/profile.php?id=100013203911445'],
  ])('names %s', (address, network, shown) => {
    expect(socialView(address)).toMatchObject({ network, address: shown })
  })

  it.each(['javascript:alert(1)', 'mailto:a@example.com', 'not an address'])('does not open %s', (address) => {
    expect(socialView(address)).toBeNull()
  })
})

describe('isFullFacebookCard', () => {
  it.each([
    ['the full card', '{"__dr":"PagePluginV2.react"}', true],
    ['the short strip', '<div class="_2p3a"><div class="_1drm"></div></div>["PagePluginTabContainer"]', false],
    ['an empty answer', '["XPagePluginController"]', false],
  ])('recognises %s', (_, html, isFull) => {
    expect(isFullFacebookCard(html)).toBe(isFull)
  })
})
