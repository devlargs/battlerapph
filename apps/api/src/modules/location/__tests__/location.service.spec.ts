import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  ForbiddenError,
  ResourceInUseError,
  ResourceNotFoundError,
} from 'src/types/errors';
import { MockLocationModel, mockLocation, mockS3Service } from '../../../mocks';
import { S3Service } from '../../s3/s3.service';
import {
  CreateLocationInput,
  LocationFilterInput,
  UpdateLocationInput,
} from '../location.input';
import { Location } from '../location.model';
import { LocationService } from '../location.service';

// Mock constants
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

// Mock utilities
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
    edges: [{ node: mockLocation }],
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
          useValue: MockLocationModel,
        },
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
        {
          provide: 'EventServiceHelpers',
          useValue: mockEventServiceHelpers,
        },
      ],
    }).compile();

    service = module.get<LocationService>(LocationService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    const createLocationInput: CreateLocationInput = {
      name: 'New Test Location',
      address: '789 New Street',
      image: null,
      imageBlurHash: null,
      imageSource: 'https://example.com/source-image.jpg',
      createdBy: 'user_123',
      email: 'new@location.com',
      phone: '+1111111111',
      googleEmbedUrl: 'https://maps.google.com/embed?new',
      province: 'Metro Manila',
    };

    it('should create a new location successfully with image', async () => {
      const mockSave = jest.fn().mockResolvedValue(mockLocation);
      MockLocationModel.mockReturnValue({ save: mockSave });

      const result = await service.create(createLocationInput);

      expect(mockS3Service.uploadFileFromUrl).toHaveBeenCalledWith(
        'https://example.com/source-image.jpg',
        'location',
        'New Test Location',
      );
      expect(MockLocationModel).toHaveBeenCalledWith({
        ...createLocationInput,
        image: 'https://test-bucket.s3.amazonaws.com/test-image.jpg',
        imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
        region: 'National Capital Region',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(mockLocation);
    });

    it('should create a new location successfully without image', async () => {
      const inputWithoutImage = { ...createLocationInput, imageSource: null };
      const mockSave = jest.fn().mockResolvedValue(mockLocation);
      MockLocationModel.mockReturnValue({ save: mockSave });

      const result = await service.create(inputWithoutImage);

      expect(mockS3Service.uploadFileFromUrl).not.toHaveBeenCalled();
      expect(MockLocationModel).toHaveBeenCalledWith({
        ...inputWithoutImage,
        region: 'National Capital Region',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(mockLocation);
    });

    it('should handle duplicate name error and cleanup uploaded image', async () => {
      const mockSave = jest
        .fn()
        .mockRejectedValue(new Error('Duplicate key error'));
      MockLocationModel.mockReturnValue({ save: mockSave });

      await expect(service.create(createLocationInput)).rejects.toThrow(
        'Duplicate key error',
      );

      expect(mockS3Service.uploadFileFromUrl).toHaveBeenCalled();
      expect(mockS3Service.deleteFile).toHaveBeenCalledWith(
        'location',
        'https://test-bucket.s3.amazonaws.com/test-image.jpg',
      );
    });
  });

  describe('getById', () => {
    it('should return location by id', async () => {
      const mockExec = jest.fn().mockResolvedValue(mockLocation);
      MockLocationModel.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.getById('location_123' as any);

      expect(MockLocationModel.findById).toHaveBeenCalledWith('location_123');
      expect(result).toEqual(mockLocation);
    });

    it('should return location by id with specific fields', async () => {
      const mockExec = jest.fn().mockResolvedValue(mockLocation);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MockLocationModel.findById.mockImplementation(() => ({
        select: mockSelect,
      }));

      const result = await service.getById('location_123' as any, [
        'name',
        'address',
      ]);

      expect(mockSelect).toHaveBeenCalledWith(['name', 'address']);
      expect(result).toEqual(mockLocation);
    });
  });

  describe('getBySlug', () => {
    it('should return location by slug', async () => {
      const mockExec = jest.fn().mockResolvedValue(mockLocation);
      MockLocationModel.findOne.mockReturnValue({
        exec: mockExec,
      });

      const result = await service.getBySlug('test-location');

      expect(MockLocationModel.findOne).toHaveBeenCalledWith({
        slug: 'test-location',
      });
      expect(result).toEqual(mockLocation);
    });
  });

  describe('delete', () => {
    it('should delete location successfully for superadmin', async () => {
      const locationId = 'location_123';
      MockLocationModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => mockLocation }),
      }));
      MockLocationModel.deleteOne.mockResolvedValue({ deletedCount: 1 });
      mockEventServiceHelpers.locationHasEvent.mockResolvedValue(false);

      const result = await service.delete(locationId, 'superadmin');

      expect(MockLocationModel.findById).toHaveBeenCalledWith(locationId);
      expect(mockEventServiceHelpers.locationHasEvent).toHaveBeenCalledWith(
        locationId,
      );
      expect(MockLocationModel.deleteOne).toHaveBeenCalledWith({
        _id: locationId,
      });
      expect(mockS3Service.deleteFile).toHaveBeenCalledWith(
        'location',
        mockLocation.image,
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
      MockLocationModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(service.delete(locationId, 'superadmin')).rejects.toThrow(
        new ResourceNotFoundError('Location not found'),
      );
    });

    it('should throw ResourceInUseError when location has associated events', async () => {
      const locationId = 'location_123';
      MockLocationModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => mockLocation }),
      }));
      mockEventServiceHelpers.locationHasEvent.mockResolvedValue(true);

      await expect(service.delete(locationId, 'superadmin')).rejects.toThrow(
        new ResourceInUseError('Location is associated with an event'),
      );
    });

    it('should delete location image from S3 when location has image', async () => {
      const locationId = 'location_123';
      const locationWithImage = {
        ...mockLocation,
        image: 'https://example.com/location-image.jpg',
      };
      MockLocationModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => locationWithImage }),
      }));
      MockLocationModel.deleteOne.mockResolvedValue({ deletedCount: 1 });
      mockEventServiceHelpers.locationHasEvent.mockResolvedValue(false);

      const result = await service.delete(locationId, 'superadmin');

      expect(mockS3Service.deleteFile).toHaveBeenCalledWith(
        'location',
        'https://example.com/location-image.jpg',
      );
      expect(result).toBe(true);
    });
  });

  describe('list', () => {
    it('should return locations list with filters', async () => {
      const filters: LocationFilterInput = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [{ node: mockLocation }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
    });
  });

  describe('update', () => {
    const updateLocationInput: UpdateLocationInput = {
      name: 'Updated Test Location',
      address: '456 Updated Street',
      image: null,
      imageBlurHash: null,
      imageSource: 'https://example.com/updated-source.jpg',
      updatedBy: 'user_456',
      email: 'updated@location.com',
      phone: '+2222222222',
      googleEmbedUrl: 'https://maps.google.com/embed?updated',
      province: 'Cebu',
      region: null,
    };

    it('should update location successfully', async () => {
      const locationId = 'location_123';
      const updatedLocation = { ...mockLocation, ...updateLocationInput };
      MockLocationModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => mockLocation }),
      }));
      MockLocationModel.findOneAndUpdate.mockResolvedValue(updatedLocation);

      const result = await service.update(updateLocationInput, locationId);

      expect(MockLocationModel.findById).toHaveBeenCalledWith(locationId);
      expect(mockS3Service.transformUpdateInput).toHaveBeenCalledWith(
        {
          ...updateLocationInput,
          region: 'Central Visayas',
        },
        mockLocation.image,
        'location',
        updateLocationInput.name,
        mockLocation.imageSource,
      );
      expect(MockLocationModel.findOneAndUpdate).toHaveBeenCalledWith(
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
      MockLocationModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(
        service.update(updateLocationInput, locationId),
      ).rejects.toThrow(new ResourceNotFoundError('Location not found'));
    });

    it('should handle update error and cleanup uploaded image', async () => {
      const locationId = 'location_123';
      MockLocationModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => mockLocation }),
      }));
      MockLocationModel.findOneAndUpdate.mockImplementation(() => {
        throw new Error('Update failed');
      });

      await expect(
        service.update(updateLocationInput, locationId),
      ).rejects.toThrow('Failed to update location');

      expect(mockS3Service.deleteFile).toHaveBeenCalledWith(
        'location',
        'https://test-bucket.s3.amazonaws.com/updated-image.jpg',
      );
    });
  });

  describe('countDocuments', () => {
    it('should return total count of locations', async () => {
      MockLocationModel.countDocuments.mockResolvedValue(25);

      const result = await service.countDocuments();

      expect(MockLocationModel.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(25);
    });

    it('should return count of locations with images', async () => {
      MockLocationModel.countDocuments.mockResolvedValue(15);

      const result = await service.countDocuments(true);

      expect(MockLocationModel.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(15);
    });
  });
});
