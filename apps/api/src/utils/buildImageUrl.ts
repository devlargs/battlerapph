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

  // If it's already a full URL, return as is
  if (key.startsWith('https://') || key.startsWith('http://')) {
    return key;
  }

  // If it's a CloudFront URL, return as is
  if (key.includes('cloudfront.net')) {
    return key;
  }

  // Try CloudFront URL first
  const cloudfrontUrl = configService.get('AWS_CLOUDFRONT_URL');
  if (cloudfrontUrl) {
    // Remove trailing slash from CloudFront URL if present
    const baseUrl = cloudfrontUrl.endsWith('/')
      ? cloudfrontUrl.slice(0, -1)
      : cloudfrontUrl;

    // Remove leading slash from key if present
    const cleanKey = key.startsWith('/') ? key.slice(1) : key;

    return `${baseUrl}/${cleanKey}`;
  }

  // Fallback to S3 bucket URL
  const bucketUrl = configService.get('AWS_S3_BUCKET_URL');
  if (bucketUrl) {
    return `${bucketUrl}/${key}`;
  }

  throw new Error(
    'Neither AWS_CLOUDFRONT_URL nor AWS_S3_BUCKET_URL environment variables are configured',
  );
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

  // If it's already a key, ensure no leading slash
  return imageUrl.startsWith('/') ? imageUrl.slice(1) : imageUrl;
};
