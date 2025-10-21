import { ConfigService } from '@nestjs/config';
import {
  createImageResolver,
  createImageResolverWithField,
} from '../image-resolver.mixin';

describe('ImageResolverMixin', () => {
  let mockConfigService: ConfigService;

  beforeEach(() => {
    mockConfigService = {
      get: jest.fn().mockReturnValue('https://cdn.example.com'),
    } as any;
  });

  describe('createImageResolver', () => {
    it('should create a resolver function that builds image URL', () => {
      const resolver = createImageResolver(mockConfigService);
      const parent = {
        image: 'development/user/profile-image-123.jpg',
      };

      const result = resolver(parent);

      expect(result).toBe(
        'https://cdn.example.com/development/user/profile-image-123.jpg',
      );
    });

    it('should handle null image', () => {
      const resolver = createImageResolver(mockConfigService);
      const parent = {
        image: null,
      };

      const result = resolver(parent);

      expect(result).toBeNull();
    });

    it('should handle undefined image', () => {
      const resolver = createImageResolver(mockConfigService);
      const parent = {
        image: undefined,
      };

      const result = resolver(parent);

      expect(result).toBeNull();
    });

    it('should handle empty string image', () => {
      const resolver = createImageResolver(mockConfigService);
      const parent = {
        image: '',
      };

      const result = resolver(parent);

      expect(result).toBeNull();
    });

    it('should handle parent without image property', () => {
      const resolver = createImageResolver(mockConfigService);
      const parent = {};

      const result = resolver(parent);

      expect(result).toBeNull();
    });
  });

  describe('createImageResolverWithField', () => {
    it('should create a resolver function with default field name', () => {
      const resolver = createImageResolverWithField(mockConfigService);
      const parent = {
        image: 'development/user/profile-image-123.jpg',
      };

      const result = resolver(parent);

      expect(result).toBe(
        'https://cdn.example.com/development/user/profile-image-123.jpg',
      );
    });

    it('should create a resolver function with custom field name', () => {
      const resolver = createImageResolverWithField(
        mockConfigService,
        'thumbnail',
      );
      const parent = {
        thumbnail: 'development/user/thumbnail-123.jpg',
      };

      const result = resolver(parent);

      expect(result).toBe(
        'https://cdn.example.com/development/user/thumbnail-123.jpg',
      );
    });

    it('should handle null image with custom field name', () => {
      const resolver = createImageResolverWithField(
        mockConfigService,
        'thumbnail',
      );
      const parent = {
        thumbnail: null,
      };

      const result = resolver(parent);

      expect(result).toBeNull();
    });

    it('should handle undefined image with custom field name', () => {
      const resolver = createImageResolverWithField(
        mockConfigService,
        'thumbnail',
      );
      const parent = {
        thumbnail: undefined,
      };

      const result = resolver(parent);

      expect(result).toBeNull();
    });

    it('should handle empty string image with custom field name', () => {
      const resolver = createImageResolverWithField(
        mockConfigService,
        'thumbnail',
      );
      const parent = {
        thumbnail: '',
      };

      const result = resolver(parent);

      expect(result).toBeNull();
    });

    it('should handle parent without custom field', () => {
      const resolver = createImageResolverWithField(
        mockConfigService,
        'thumbnail',
      );
      const parent = {};

      const result = resolver(parent);

      expect(result).toBeNull();
    });

    it('should handle parent with wrong field name', () => {
      const resolver = createImageResolverWithField(
        mockConfigService,
        'thumbnail',
      );
      const parent = {
        image: 'development/user/profile-image-123.jpg',
      };

      const result = resolver(parent);

      expect(result).toBeNull();
    });
  });
});
