import { ConfigService } from '@nestjs/config';

/**
 * Builds the full image URL from an S3 key using CloudFront URL
 * @param key - The S3 key (stored in database)
 * @param configService - NestJS ConfigService instance
 * @returns Full CloudFront URL or null if key is not provided
 */
export const buildImageUrl = (
  key: string | null | undefined,
  configService: ConfigService,
): string | null => {
  if (!key) {
    return null;
  }

  const cloudfrontUrl = configService.get('AWS_CLOUDFRONT_URL');
  if (!cloudfrontUrl) {
    throw new Error(
      'AWS_CLOUDFRONT_URL environment variable is not configured',
    );
  }

  // Remove trailing slash from CloudFront URL if present
  const baseUrl = cloudfrontUrl.endsWith('/')
    ? cloudfrontUrl.slice(0, -1)
    : cloudfrontUrl;

  // Remove leading slash from key if present
  const cleanKey = key.startsWith('/') ? key.slice(1) : key;

  return `${baseUrl}/${cleanKey}`;
};

/**
 * Extracts S3 key from a full S3 URL
 * @param imageUrl - Full S3 URL (for backward compatibility during migration)
 * @returns S3 key or null if URL is invalid
 */
export const extractS3Key = (
  imageUrl: string | null | undefined,
): string | null => {
  if (!imageUrl) {
    return null;
  }

  // Handle both S3 URLs and direct keys
  if (imageUrl.startsWith('https://') || imageUrl.startsWith('http://')) {
    try {
      const url = new URL(imageUrl);
      // Extract path without leading slash
      const path = url.pathname.startsWith('/')
        ? url.pathname.slice(1)
        : url.pathname;
      return path || null;
    } catch {
      return null;
    }
  }

  // If it's already a key, return as is
  return imageUrl;
};
