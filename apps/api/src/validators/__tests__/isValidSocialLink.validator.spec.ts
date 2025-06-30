import { validate } from 'class-validator';
import { IsValidSocialLink } from '../isValidSocialLink.validator';

jest.mock('largs-utils', () => ({
  isValidSocialLink: jest.fn(),
}));

import { isValidSocialLink } from 'largs-utils';
const mockIsValidSocialLink = isValidSocialLink as jest.MockedFunction<
  typeof isValidSocialLink
>;

class TestSocialLinkClass {
  @IsValidSocialLink('instagram')
  instagramUrl: string;

  constructor(instagramUrl: string) {
    this.instagramUrl = instagramUrl;
  }
}

class TestCustomMessageClass {
  @IsValidSocialLink('youtube', {
    message: 'Custom YouTube URL validation failed',
  })
  youtubeUrl: string;

  constructor(youtubeUrl: string) {
    this.youtubeUrl = youtubeUrl;
  }
}

describe('IsValidSocialLink validator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should pass validation when social link is valid', async () => {
    const VALID_INSTAGRAM_URL = 'https://instagram.com/username';
    mockIsValidSocialLink.mockReturnValue(true);
    const testInstance = new TestSocialLinkClass(VALID_INSTAGRAM_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
    expect(mockIsValidSocialLink).toHaveBeenCalledWith(
      VALID_INSTAGRAM_URL,
      'instagram',
    );
  });

  it('should fail validation when social link is invalid', async () => {
    const INVALID_INSTAGRAM_URL = 'invalid-url';
    mockIsValidSocialLink.mockReturnValue(false);
    const testInstance = new TestSocialLinkClass(INVALID_INSTAGRAM_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(1);
    expect(actualErrors[0].property).toBe('instagramUrl');
    expect(actualErrors[0].constraints?.IsValidSocialLinkConstraint).toBe(
      'Invalid Instagram URL',
    );
    expect(mockIsValidSocialLink).toHaveBeenCalledWith(
      INVALID_INSTAGRAM_URL,
      'instagram',
    );
  });

  it('should pass validation when value is empty string', async () => {
    const EMPTY_STRING = '';
    const testInstance = new TestSocialLinkClass(EMPTY_STRING);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
    expect(mockIsValidSocialLink).not.toHaveBeenCalled();
  });

  it('should pass validation when value is null', async () => {
    const testInstance = new TestSocialLinkClass(null as any);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
    expect(mockIsValidSocialLink).not.toHaveBeenCalled();
  });

  it('should pass validation when value is undefined', async () => {
    const testInstance = new TestSocialLinkClass(undefined as any);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
    expect(mockIsValidSocialLink).not.toHaveBeenCalled();
  });

  it('should use custom validation message when provided', async () => {
    const INVALID_YOUTUBE_URL = 'invalid-youtube-url';
    mockIsValidSocialLink.mockReturnValue(false);
    const testInstance = new TestCustomMessageClass(INVALID_YOUTUBE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(1);
    expect(actualErrors[0].property).toBe('youtubeUrl');
    expect(actualErrors[0].constraints?.IsValidSocialLinkConstraint).toBe(
      'Custom YouTube URL validation failed',
    );
    expect(mockIsValidSocialLink).toHaveBeenCalledWith(
      INVALID_YOUTUBE_URL,
      'youtube',
    );
  });

  it('should generate default message with capitalized platform name', async () => {
    class TestTwitterClass {
      @IsValidSocialLink('twitter')
      twitterUrl: string;

      constructor(twitterUrl: string) {
        this.twitterUrl = twitterUrl;
      }
    }

    const INVALID_TWITTER_URL = 'invalid-twitter-url';
    mockIsValidSocialLink.mockReturnValue(false);
    const testInstance = new TestTwitterClass(INVALID_TWITTER_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(1);
    expect(actualErrors[0].property).toBe('twitterUrl');
    expect(actualErrors[0].constraints?.IsValidSocialLinkConstraint).toBe(
      'Invalid Twitter URL',
    );
    expect(mockIsValidSocialLink).toHaveBeenCalledWith(
      INVALID_TWITTER_URL,
      'twitter',
    );
  });

  it('should handle different platforms correctly', async () => {
    class TestMultiplePlatformsClass {
      @IsValidSocialLink('facebook')
      facebookUrl: string;

      @IsValidSocialLink('tiktok')
      tiktokUrl: string;

      constructor(facebookUrl: string, tiktokUrl: string) {
        this.facebookUrl = facebookUrl;
        this.tiktokUrl = tiktokUrl;
      }
    }

    const VALID_FACEBOOK_URL = 'https://facebook.com/page';
    const INVALID_TIKTOK_URL = 'invalid-tiktok';
    mockIsValidSocialLink.mockReturnValueOnce(true).mockReturnValueOnce(false);
    const testInstance = new TestMultiplePlatformsClass(
      VALID_FACEBOOK_URL,
      INVALID_TIKTOK_URL,
    );

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(1);
    expect(actualErrors[0].property).toBe('tiktokUrl');
    expect(actualErrors[0].constraints?.IsValidSocialLinkConstraint).toBe(
      'Invalid Tiktok URL',
    );
    expect(mockIsValidSocialLink).toHaveBeenCalledWith(
      VALID_FACEBOOK_URL,
      'facebook',
    );
    expect(mockIsValidSocialLink).toHaveBeenCalledWith(
      INVALID_TIKTOK_URL,
      'tiktok',
    );
  });
});
