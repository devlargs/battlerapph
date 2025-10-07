import { ConfigService } from '@nestjs/config';
import { buildImageUrl } from 'src/utils/buildImageUrl';

/**
 * Mixin for creating image field resolvers that convert S3 keys to CloudFront URLs
 * @param configService - NestJS ConfigService instance
 * @returns Resolver function that can be used as a @ResolveField
 */
export const createImageResolver = (configService: ConfigService) => {
  return function (parent: any) {
    return buildImageUrl(parent.image, configService);
  };
};

/**
 * Mixin for creating image field resolvers with custom field name
 * @param configService - NestJS ConfigService instance
 * @param fieldName - The field name to resolve (default: 'image')
 * @returns Resolver function that can be used as a @ResolveField
 */
export const createImageResolverWithField = (
  configService: ConfigService,
  fieldName: string = 'image',
) => {
  return function (parent: any) {
    return buildImageUrl(parent[fieldName], configService);
  };
};
