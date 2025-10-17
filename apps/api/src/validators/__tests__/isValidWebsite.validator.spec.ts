import { validate } from 'class-validator';
import { IsValidWebsite } from '../isValidWebsite.validator';

class TestWebsiteClass {
  @IsValidWebsite()
  websiteUrl: string;

  constructor(websiteUrl: string) {
    this.websiteUrl = websiteUrl;
  }
}

class TestCustomMessageClass {
  @IsValidWebsite({
    message: 'Custom website URL validation failed',
  })
  websiteUrl: string;

  constructor(websiteUrl: string) {
    this.websiteUrl = websiteUrl;
  }
}

describe('IsValidWebsite validator', () => {
  it('should pass validation when website URL is valid with https', async () => {
    const VALID_WEBSITE_URL = 'https://www.example.com';
    const testInstance = new TestWebsiteClass(VALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should pass validation when website URL is valid with http', async () => {
    const VALID_WEBSITE_URL = 'http://example.com';
    const testInstance = new TestWebsiteClass(VALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should pass validation when website URL has subdomain', async () => {
    const VALID_WEBSITE_URL = 'https://subdomain.example.com';
    const testInstance = new TestWebsiteClass(VALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should pass validation when website URL has path', async () => {
    const VALID_WEBSITE_URL = 'https://example.com/path/to/page';
    const testInstance = new TestWebsiteClass(VALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should pass validation when website URL has query parameters', async () => {
    const VALID_WEBSITE_URL = 'https://example.com?param=value&another=test';
    const testInstance = new TestWebsiteClass(VALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should fail validation when website URL has no protocol', async () => {
    const INVALID_WEBSITE_URL = 'www.example.com';
    const testInstance = new TestWebsiteClass(INVALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(1);
    expect(actualErrors[0].property).toBe('websiteUrl');
    expect(actualErrors[0].constraints?.IsValidWebsiteConstraint).toBe(
      'Invalid Website URL',
    );
  });

  it('should fail validation when website URL is malformed', async () => {
    const INVALID_WEBSITE_URL = 'not-a-valid-url';
    const testInstance = new TestWebsiteClass(INVALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(1);
    expect(actualErrors[0].property).toBe('websiteUrl');
    expect(actualErrors[0].constraints?.IsValidWebsiteConstraint).toBe(
      'Invalid Website URL',
    );
  });

  it('should fail validation when protocol is not http or https', async () => {
    const INVALID_WEBSITE_URL = 'ftp://example.com';
    const testInstance = new TestWebsiteClass(INVALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(1);
    expect(actualErrors[0].property).toBe('websiteUrl');
    expect(actualErrors[0].constraints?.IsValidWebsiteConstraint).toBe(
      'Invalid Website URL',
    );
  });

  it('should pass validation when value is empty string', async () => {
    const EMPTY_STRING = '';
    const testInstance = new TestWebsiteClass(EMPTY_STRING);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should pass validation when value is null', async () => {
    const testInstance = new TestWebsiteClass(null as any);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should pass validation when value is undefined', async () => {
    const testInstance = new TestWebsiteClass(undefined as any);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should use custom validation message when provided', async () => {
    const INVALID_WEBSITE_URL = 'invalid-url';
    const testInstance = new TestCustomMessageClass(INVALID_WEBSITE_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(1);
    expect(actualErrors[0].property).toBe('websiteUrl');
    expect(actualErrors[0].constraints?.IsValidWebsiteConstraint).toBe(
      'Custom website URL validation failed',
    );
  });

  it('should pass validation for localhost URLs', async () => {
    const LOCALHOST_URL = 'http://localhost:3000';
    const testInstance = new TestWebsiteClass(LOCALHOST_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });

  it('should pass validation for IP address URLs', async () => {
    const IP_URL = 'http://192.168.1.1';
    const testInstance = new TestWebsiteClass(IP_URL);

    const actualErrors = await validate(testInstance);

    expect(actualErrors).toHaveLength(0);
  });
});
