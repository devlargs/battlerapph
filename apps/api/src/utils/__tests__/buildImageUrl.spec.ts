import { ConfigService } from '@nestjs/config';
import { buildImageUrl, extractS3Key } from '../buildImageUrl';

describe('buildImageUrl', () => {
  let configService: ConfigService;

  beforeEach(() => {
    configService = {
      get: jest.fn(),
    } as any;
  });

  describe('buildImageUrl', () => {
    it('should return null when key is null', () => {
      (configService.get as jest.Mock).mockReturnValue(
        'https://cdn.example.com',
      );

      const result = buildImageUrl(null, configService);

      expect(result).toBeNull();
    });

    it('should return null when key is undefined', () => {
      (configService.get as jest.Mock).mockReturnValue(
        'https://cdn.example.com',
      );

      const result = buildImageUrl(undefined, configService);

      expect(result).toBeNull();
    });

    it('should return null when key is empty string', () => {
      (configService.get as jest.Mock).mockReturnValue(
        'https://cdn.example.com',
      );

      const result = buildImageUrl('', configService);

      expect(result).toBeNull();
    });

    it('should build URL correctly with valid key and CloudFront URL', () => {
      (configService.get as jest.Mock).mockReturnValue(
        'https://cdn.example.com',
      );

      const result = buildImageUrl('prod/user/image.jpg', configService);

      expect(result).toBe('https://cdn.example.com/prod/user/image.jpg');
    });

    it('should handle CloudFront URL with trailing slash', () => {
      (configService.get as jest.Mock).mockReturnValue(
        'https://cdn.example.com/',
      );

      const result = buildImageUrl('prod/user/image.jpg', configService);

      expect(result).toBe('https://cdn.example.com/prod/user/image.jpg');
    });

    it('should handle key with leading slash', () => {
      (configService.get as jest.Mock).mockReturnValue(
        'https://cdn.example.com',
      );

      const result = buildImageUrl('/prod/user/image.jpg', configService);

      expect(result).toBe('https://cdn.example.com/prod/user/image.jpg');
    });

    it('should throw error when CloudFront URL is not configured', () => {
      (configService.get as jest.Mock).mockReturnValue(undefined);

      expect(() => {
        buildImageUrl('prod/user/image.jpg', configService);
      }).toThrow(
        'Neither AWS_CLOUDFRONT_URL nor AWS_S3_BUCKET_URL environment variables are configured',
      );
    });
  });

  describe('extractS3Key', () => {
    it('should return null when imageUrl is null', () => {
      const result = extractS3Key(null);
      expect(result).toBeNull();
    });

    it('should return null when imageUrl is undefined', () => {
      const result = extractS3Key(undefined);
      expect(result).toBeNull();
    });

    it('should return null when imageUrl is empty string', () => {
      const result = extractS3Key('');
      expect(result).toBeNull();
    });

    it('should extract key from full S3 URL', () => {
      const result = extractS3Key(
        'https://bucket.s3.amazonaws.com/prod/user/image.jpg',
      );
      expect(result).toBe('prod/user/image.jpg');
    });

    it('should extract key from S3 URL with leading slash', () => {
      const result = extractS3Key(
        'https://bucket.s3.amazonaws.com/prod/user/image.jpg',
      );
      expect(result).toBe('prod/user/image.jpg');
    });

    it('should return key as is when it is already a key', () => {
      const result = extractS3Key('prod/user/image.jpg');
      expect(result).toBe('prod/user/image.jpg');
    });

    it('should handle key with leading slash', () => {
      const result = extractS3Key('/prod/user/image.jpg');
      expect(result).toBe('prod/user/image.jpg');
    });

    it('should return null for invalid URL', () => {
      const result = extractS3Key('not-a-valid-url');
      expect(result).toBe('not-a-valid-url');
    });
  });
});
