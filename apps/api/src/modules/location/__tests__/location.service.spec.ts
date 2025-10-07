import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  ForbiddenError,
  ResourceInUseError,
  ResourceNotFoundError,
} from 'src/types/errors';
import {
  MOCK_BLUR_HASHES,
  MOCK_LOCATION,
  MOCK_LOCATION_IMAGE_URL,
  MOCK_LOCATION_INPUT_WITH_IMAGE_SOURCE,
  MOCK_LOCATION_MODEL,
  MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE,
  MOCK_ROLE_SERVICE,
  MOCK_S3_SERVICE,
} from '../../../mocks';
import { RoleService } from '../../common/role/role.service';
import { S3Service } from '../../s3/s3.service';
import { LocationFilterInput } from '../location.input';
import { Location } from '../location.model';
import { LocationService } from '../location.service';

jest.mock('src/constants/province', () => ({
  PROVINCES: {
    'Metro Manila': { name: 'Metro Manila', region: 'NCR', id: 'MM' },
    Cebu: { name: 'Cebu', region: 'VII', id: 'CEB' },
  },
}));

jest.mock('src/constants/regions', () => ({
  REGIONS: {
    NCR: {
      name: 'National Capital Region',
      label: 'National Capital Region',
      id: 'NCR',
    },
    VII: { name: 'Central Visayas', label: 'Central Visayas', id: 'VII' },
  },
}));

jest.mock('src/utils/createUniqueDocument', () => ({
  createUniqueDocument: jest
    .fn()
    .mockImplementation((model, data, key, cleanupCallback) => {
      const instance = model(data);
      return instance.save().catch(async (error) => {
        if (cleanupCallback) {
          await cleanupCallback();
        }
        throw error;
      });
    }),
}));

jest.mock('src/utils/paginateWithFilters', () => ({
  paginateWithFilters: jest.fn().mockResolvedValue({
    edges: [{ node: MOCK_LOCATION }],
    pageInfo: { hasNextPage: false, hasPreviousPage: false },
    totalCount: 1,
  }),
}));

describe('LocationService', () => {
  let service: LocationService;
  let mockEventServiceHelpers: any;

  beforeEach(async () => {
    mockEventServiceHelpers = {
      locationHasEvent: jest.fn().mockResolvedValue(false),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationService,
        {
          provide: getModelToken(Location.name),
          useValue: MOCK_LOCATION_MODEL,
        },
        {
          provide: S3Service,
          useValue: MOCK_S3_SERVICE,
        },
        {
          provide: 'EventServiceHelpers',
          useValue: mockEventServiceHelpers,
        },
        {
          provide: RoleService,
          useValue: MOCK_ROLE_SERVICE,
        },
      ],
    }).compile();

    service = module.get<LocationService>(LocationService);

    jest.clearAllMocks();

    // Configure RoleService mock
    MOCK_ROLE_SERVICE.isSuperAdmin.mockImplementation(
      (email: string) =>
        email === 'superadmin' || email === 'admin@example.com',
    );
    MOCK_ROLE_SERVICE.isAdmin.mockImplementation(
      (email: string) => email === 'admin@example.com',
    );
    MOCK_ROLE_SERVICE.hasRole.mockImplementation(
      (email: string, role: string) => {
        if (email === 'superadmin') return true;
        if (email === 'admin@example.com' && role === 'admin') return true;
        return false;
      },
    );
  });

  describe('create', () => {
    it('should create a new location successfully with image', async () => {
      const mockSave = jest.fn().mockResolvedValue(MOCK_LOCATION);
      MOCK_LOCATION_MODEL.mockReturnValue({ save: mockSave });

      const result = await service.create(
        MOCK_LOCATION_INPUT_WITH_IMAGE_SOURCE,
      );

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalledWith(
        'https://example.com/source-image.jpg',
        'location',
        'New Test Location',
      );
      expect(MOCK_LOCATION_MODEL).toHaveBeenCalledWith({
        ...MOCK_LOCATION_INPUT_WITH_IMAGE_SOURCE,
        image: 'https://test-bucket.s3.amazonaws.com/test-image.jpg',
        imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
        region: 'National Capital Region',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(MOCK_LOCATION);
    });

    it('should create a new location successfully without image', async () => {
      const inputWithoutImage = {
        ...MOCK_LOCATION_INPUT_WITH_IMAGE_SOURCE,
        imageSource: null,
      };
      const mockSave = jest.fn().mockResolvedValue(MOCK_LOCATION);
      MOCK_LOCATION_MODEL.mockReturnValue({ save: mockSave });

      const result = await service.create(inputWithoutImage);

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).not.toHaveBeenCalled();
      expect(MOCK_LOCATION_MODEL).toHaveBeenCalledWith({
        ...inputWithoutImage,
        region: 'National Capital Region',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(MOCK_LOCATION);
    });

    it('should handle duplicate name error and cleanup uploaded image', async () => {
      const mockSave = jest
        .fn()
        .mockRejectedValue(new Error('Duplicate key error'));
      MOCK_LOCATION_MODEL.mockReturnValue({ save: mockSave });

      await expect(
        service.create(MOCK_LOCATION_INPUT_WITH_IMAGE_SOURCE),
      ).rejects.toThrow('Duplicate key error');

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalled();
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'location',
        'https://test-bucket.s3.amazonaws.com/test-image.jpg',
      );
    });
  });

  describe('getById', () => {
    it('should return location by id', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LOCATION);
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.getById('location_123' as any);

      expect(MOCK_LOCATION_MODEL.findById).toHaveBeenCalledWith('location_123');
      expect(result).toEqual(MOCK_LOCATION);
    });

    it('should return location by id with specific fields', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LOCATION);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: mockSelect,
      }));

      const result = await service.getById('location_123' as any, [
        'name',
        'address',
      ]);

      expect(mockSelect).toHaveBeenCalledWith(['name', 'address']);
      expect(result).toEqual(MOCK_LOCATION);
    });
  });

  describe('getBySlug', () => {
    it('should return location by slug', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LOCATION);
      MOCK_LOCATION_MODEL.findOne.mockReturnValue({
        exec: mockExec,
      });

      const result = await service.getBySlug('test-location');

      expect(MOCK_LOCATION_MODEL.findOne).toHaveBeenCalledWith({
        slug: 'test-location',
      });
      expect(result).toEqual(MOCK_LOCATION);
    });
  });

  describe('delete', () => {
    it('should delete location successfully for superadmin', async () => {
      const locationId = 'location_123';
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_LOCATION }),
      }));
      MOCK_LOCATION_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
      mockEventServiceHelpers.locationHasEvent.mockResolvedValue(false);

      const result = await service.delete(locationId, 'superadmin');

      expect(MOCK_LOCATION_MODEL.findById).toHaveBeenCalledWith(locationId);
      expect(mockEventServiceHelpers.locationHasEvent).toHaveBeenCalledWith(
        locationId,
      );
      expect(MOCK_LOCATION_MODEL.deleteOne).toHaveBeenCalledWith({
        _id: locationId,
      });
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'location',
        MOCK_LOCATION.image,
      );
      expect(result).toBe(true);
    });

    it('should throw ForbiddenError when non-superadmin tries to delete location', async () => {
      const locationId = 'location_123';

      await expect(service.delete(locationId, 'user')).rejects.toThrow(
        new ForbiddenError(
          'You do not have permission to delete this location',
        ),
      );
    });

    it('should throw ResourceNotFoundError when location not found', async () => {
      const locationId = 'location_456';
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(service.delete(locationId, 'superadmin')).rejects.toThrow(
        new ResourceNotFoundError('Location not found'),
      );
    });

    it('should throw ResourceInUseError when location has associated events', async () => {
      const locationId = 'location_123';
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_LOCATION }),
      }));
      mockEventServiceHelpers.locationHasEvent.mockResolvedValue(true);

      await expect(service.delete(locationId, 'superadmin')).rejects.toThrow(
        new ResourceInUseError('Location is associated with an event'),
      );
    });

    it('should delete location image from S3 when location has image', async () => {
      const locationId = 'location_123';
      const locationWithImage = {
        ...MOCK_LOCATION,
        image: MOCK_LOCATION_IMAGE_URL,
      };
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => locationWithImage }),
      }));
      MOCK_LOCATION_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
      mockEventServiceHelpers.locationHasEvent.mockResolvedValue(false);

      const result = await service.delete(locationId, 'superadmin');

      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'location',
        MOCK_LOCATION_IMAGE_URL,
      );
      expect(result).toBe(true);
    });
  });

  describe('list', () => {
    it('should return locations list with filters', async () => {
      const filters: LocationFilterInput = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [{ node: MOCK_LOCATION }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
    });
  });

  describe('update', () => {
    it('should update location successfully', async () => {
      const locationId = 'location_123';
      const updatedLocation = {
        ...MOCK_LOCATION,
        ...MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE,
      };
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_LOCATION }),
      }));
      MOCK_LOCATION_MODEL.findOneAndUpdate.mockResolvedValue(updatedLocation);

      const result = await service.update(
        MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE,
        locationId,
      );

      expect(MOCK_LOCATION_MODEL.findById).toHaveBeenCalledWith(locationId);
      expect(MOCK_S3_SERVICE.transformUpdateInput).toHaveBeenCalledWith(
        {
          ...MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE,
          region: 'Central Visayas',
        },
        MOCK_LOCATION.image,
        'location',
        MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE.name,
        MOCK_LOCATION.imageSource,
      );
      expect(MOCK_LOCATION_MODEL.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: locationId },
        {
          name: 'Updated Location',
          address: 'Updated Address',
          image: 'https://test-bucket.s3.amazonaws.com/updated-image.jpg',
          imageBlurHash: 'data:image/jpeg;base64,updated-blur-hash',
          region: 'Updated Region',
        },
        { new: true },
      );
      expect(result).toEqual(updatedLocation);
    });

    it('should throw ResourceNotFoundError when location not found', async () => {
      const locationId = 'location_456';
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(
        service.update(MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE, locationId),
      ).rejects.toThrow(new ResourceNotFoundError('Location not found'));
    });

    it('should handle update error and cleanup uploaded image', async () => {
      const locationId = 'location_123';
      MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_LOCATION }),
      }));
      MOCK_LOCATION_MODEL.findOneAndUpdate.mockImplementation(() => {
        throw new Error('Update failed');
      });

      await expect(
        service.update(MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE, locationId),
      ).rejects.toThrow('Failed to update location');

      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'location',
        'https://test-bucket.s3.amazonaws.com/updated-image.jpg',
      );
    });
  });

  describe('countDocuments', () => {
    it('should return total count of locations', async () => {
      MOCK_LOCATION_MODEL.countDocuments.mockResolvedValue(25);

      const result = await service.countDocuments();

      expect(MOCK_LOCATION_MODEL.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(25);
    });

    it('should return count of locations with images', async () => {
      MOCK_LOCATION_MODEL.countDocuments.mockResolvedValue(15);

      const result = await service.countDocuments(true);

      expect(MOCK_LOCATION_MODEL.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(15);
    });
  });
});
