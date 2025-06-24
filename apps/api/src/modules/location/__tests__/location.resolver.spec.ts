import { Test, TestingModule } from '@nestjs/testing';
import { mockContext, mockLocation, mockLocationService } from '../../../mocks';
import {
  CreateLocationInput,
  LocationFilterInput,
  UpdateLocationInput,
} from '../location.input';
import { LocationResolver } from '../location.resolver';
import { LocationService } from '../location.service';

describe('LocationResolver', () => {
  let resolver: LocationResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationResolver,
        {
          provide: LocationService,
          useValue: mockLocationService,
        },
      ],
    }).compile();

    resolver = module.get<LocationResolver>(LocationResolver);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('location', () => {
    it('should return a location by id', async () => {
      const locationId = 'location_123';
      mockLocationService.getById.mockResolvedValue(mockLocation);

      const result = await resolver.location(locationId);

      expect(mockLocationService.getById).toHaveBeenCalledWith(locationId);
      expect(result).toEqual(mockLocation);
    });

    it('should return null when location not found', async () => {
      const locationId = 'location_456';
      mockLocationService.getById.mockResolvedValue(null);

      const result = await resolver.location(locationId);

      expect(mockLocationService.getById).toHaveBeenCalledWith(locationId);
      expect(result).toBeNull();
    });
  });

  describe('locationBySlug', () => {
    it('should return a location by slug', async () => {
      const slug = 'test-location';
      mockLocationService.getBySlug.mockResolvedValue(mockLocation);

      const result = await resolver.locationBySlug(slug);

      expect(mockLocationService.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(mockLocation);
    });

    it('should return null when location not found by slug', async () => {
      const slug = 'non-existent-location';
      mockLocationService.getBySlug.mockResolvedValue(null);

      const result = await resolver.locationBySlug(slug);

      expect(mockLocationService.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toBeNull();
    });
  });

  describe('locations', () => {
    it('should return locations list with filters', async () => {
      const filters: LocationFilterInput = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [{ node: mockLocation }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      mockLocationService.list.mockResolvedValue(mockConnection);

      const result = await resolver.locations(filters);

      expect(mockLocationService.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockConnection);
    });

    it('should return locations list without filters', async () => {
      const mockConnection = {
        edges: [{ node: mockLocation }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      mockLocationService.list.mockResolvedValue(mockConnection);

      const result = await resolver.locations();

      expect(mockLocationService.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createLocation', () => {
    const createLocationInput: CreateLocationInput = {
      name: 'New Test Location',
      address: '789 New Street',
      image: null,
      imageBlurHash: null,
      imageSource: 'https://example.com/source-image.jpg',
      createdBy: null,
      email: 'new@location.com',
      phone: '+1111111111',
      googleEmbedUrl: 'https://maps.google.com/embed?new',
      province: 'Ontario',
    };

    it('should create a new location', async () => {
      const createdLocation = { ...mockLocation, ...createLocationInput };
      mockLocationService.create.mockResolvedValue(createdLocation);

      const result = await resolver.createLocation(
        createLocationInput,
        mockContext,
      );

      expect(mockLocationService.create).toHaveBeenCalledWith({
        ...createLocationInput,
        createdBy: 'user_123',
      });
      expect(result).toEqual(createdLocation);
    });
  });

  describe('deleteLocation', () => {
    it('should delete a location successfully', async () => {
      const locationId = 'location_456';
      mockLocationService.delete.mockResolvedValue(true);

      const result = await resolver.deleteLocation(locationId, mockContext);

      expect(mockLocationService.delete).toHaveBeenCalledWith(
        locationId,
        'user',
      );
      expect(result).toBe(true);
    });

    it('should return false when location deletion fails', async () => {
      const locationId = 'location_456';
      mockLocationService.delete.mockResolvedValue(false);

      const result = await resolver.deleteLocation(locationId, mockContext);

      expect(mockLocationService.delete).toHaveBeenCalledWith(
        locationId,
        'user',
      );
      expect(result).toBe(false);
    });
  });

  describe('updateLocation', () => {
    const updateLocationInput: UpdateLocationInput = {
      name: 'Updated Test Location',
      address: '456 Updated Street',
      image: null,
      imageBlurHash: null,
      imageSource: null,
      updatedBy: null,
      email: 'updated@location.com',
      phone: '+2222222222',
      googleEmbedUrl: 'https://maps.google.com/embed?updated',
      province: 'Quebec',
      region: null,
    };

    it('should update a location successfully', async () => {
      const locationId = 'location_123';
      const updatedLocation = { ...mockLocation, ...updateLocationInput };
      mockLocationService.update.mockResolvedValue(updatedLocation);

      const result = await resolver.updateLocation(
        updateLocationInput,
        locationId,
        mockContext,
      );

      expect(mockLocationService.update).toHaveBeenCalledWith(
        { ...updateLocationInput, updatedBy: 'user_123' },
        locationId,
      );
      expect(result).toEqual(updatedLocation);
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: 'creator_123', firstName: 'Creator' };
      const locationDocument = {
        ...mockLocation,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = creator;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(locationDocument as any);

      expect(locationDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(creator);
    });

    it('should return null when createdBy is null', async () => {
      const locationDocument = {
        ...mockLocation,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(locationDocument as any);

      expect(locationDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      const updater = { _id: 'updater_123', firstName: 'Updater' };
      const locationDocument = {
        ...mockLocation,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = updater;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(locationDocument as any);

      expect(locationDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(updater);
    });

    it('should return null when updatedBy is null', async () => {
      const locationDocument = {
        ...mockLocation,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(locationDocument as any);

      expect(locationDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('provinces', () => {
    it('should return sorted provinces', async () => {
      const result = await resolver.provinces();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      // Check if provinces are sorted by name
      for (let i = 0; i < result.length - 1; i++) {
        expect(
          result[i].name.localeCompare(result[i + 1].name),
        ).toBeLessThanOrEqual(0);
      }
    });
  });

  describe('regions', () => {
    it('should return sorted regions', async () => {
      const result = await resolver.regions();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      // Check if regions are sorted by name
      for (let i = 0; i < result.length - 1; i++) {
        expect(
          result[i].name.localeCompare(result[i + 1].name),
        ).toBeLessThanOrEqual(0);
      }
    });
  });
});
