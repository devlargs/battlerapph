import { describe, expect, it } from 'vitest';
import {
  acceptDetails,
  blankFields,
  GENERATED_FIELDS,
  profileUrl,
  type EmceeDetails,
  type GeneratedField,
} from './generatedEmcee';

const blank = Object.fromEntries(
  GENERATED_FIELDS.map((field) => [field, null])
) as unknown as EmceeDetails;
const found = (value: string, confidence = 97, source: string | null = 'https://news.ph/a') => ({
  value,
  confidence,
  source,
});

describe('acceptDetails', () => {
  it('keeps details from 95% and leaves the rest blank', () => {
    expect(
      acceptDetails(
        {
          firstName: found(' Marlon ', 95),
          lastName: found('Peroramas', 94.9),
          facebook: found('https://facebook.com/loonie', 80),
          longDescription: { value: null, confidence: 99, source: 'https://news.ph/a' },
        },
        blank
      )
    ).toEqual({ firstName: 'Marlon' });
  });

  it('needs a web page as the source and a real value', () => {
    expect(
      acceptDetails(
        {
          firstName: found('Marlon', 99, null),
          lastName: found('Peroramas', 99, 'common knowledge'),
          shortDescription: found('N/A', 99),
        },
        blank
      )
    ).toEqual({});
  });

  it('fills blanks and "N/A" but never an entered value', () => {
    const emcee = { ...blank, firstName: 'N/A', lastName: 'Entered', shortDescription: ' ' };
    expect(blankFields(emcee)).not.toContain('lastName');
    expect(
      acceptDetails(
        {
          firstName: found('Marlon'),
          lastName: found('Peroramas'),
          shortDescription: found('An emcee.'),
        },
        emcee
      )
    ).toEqual({ firstName: 'Marlon', shortDescription: 'An emcee.' });
  });

  it('drops links that are not profiles', () => {
    expect(
      acceptDetails({ youtube: found('https://www.youtube.com/watch?v=qTxu9t8edV8') }, blank)
    ).toEqual({});
  });
});

describe('profileUrl', () => {
  it.each<[GeneratedField, string, string | null]>([
    ['facebook', 'https://m.facebook.com/loonie/?ref=x', 'https://www.facebook.com/loonie'],
    [
      'facebook',
      'https://www.facebook.com/profile.php?id=1000&sk=about',
      'https://www.facebook.com/profile.php?id=1000',
    ],
    [
      'facebook',
      'https://www.facebook.com/people/Lon-Ie/61550',
      'https://www.facebook.com/people/Lon-Ie/61550',
    ],
    ['facebook', 'https://www.facebook.com/loonie/posts/1', null],
    ['facebook', 'https://www.facebook.com/watch/?v=1', null],
    ['facebook', 'https://facebook.com.evil.ph/loonie', null],
    ['instagram', 'http://instagram.com/loonie/?hl=en', 'https://www.instagram.com/loonie'],
    ['instagram', 'https://www.instagram.com/p/Cxyz/', null],
    ['twitter', 'https://twitter.com/loonie', 'https://x.com/loonie'],
    ['twitter', 'https://x.com/loonie/status/1', null],
    [
      'spotify',
      'https://open.spotify.com/intl-ph/artist/4Z8?si=a',
      'https://open.spotify.com/artist/4Z8',
    ],
    ['spotify', 'https://open.spotify.com/track/4Z8', null],
    ['youtube', 'https://youtube.com/@loonie/videos', 'https://www.youtube.com/@loonie'],
    ['youtube', 'https://www.youtube.com/channel/UC1', 'https://www.youtube.com/channel/UC1'],
    ['youtube', 'https://www.youtube.com/loonieverse', 'https://www.youtube.com/loonieverse'],
    ['youtube', 'https://www.youtube.com/playlist?list=1', null],
    ['youtube', 'https://www.youtube.com/shorts/abc', null],
    ['youtube', 'https://youtu.be/qTxu9t8edV8', null],
    ['youtube', 'https://www.instagram.com/loonie', null],
    ['instagram', '@loonie', null],
    ['instagram', 'https://www.instagram.com/', null],
  ])('%s %s', (field, value, expected) => {
    expect(profileUrl(field, value)).toBe(expected);
  });
});
