import { ConfigService } from '@nestjs/config';

export const buildImageUrl = (
  imageUrl: string | null | undefined,
  configService: ConfigService,
): string | null => {
  if (!imageUrl) {
    return null;
  }

  // If it's already a full URL, return as is
  if (imageUrl.startsWith('https://') || imageUrl.startsWith('http://')) {
    return imageUrl;
  }

  // If it's a CloudFront URL, return as is
  if (imageUrl.includes('cloudfront.net')) {
    return imageUrl;
  }

  // Build full S3 URL
  const bucketUrl = configService.get('AWS_S3_BUCKET_URL');
  return `${bucketUrl}/${imageUrl}`;
};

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
