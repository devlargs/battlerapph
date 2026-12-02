import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_CONTEXT,
  MOCK_CREATE_LOCATION_INPUT,
  MOCK_IDS,
  MOCK_LOCATION,
  MOCK_LOCATION_SERVICE,
  MOCK_UPDATE_LOCATION_INPUT,
} from '../../../mocks';
import { LocationFilterInput } from '../location.input';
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
          useValue: MOCK_LOCATION_SERVICE,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<LocationResolver>(LocationResolver);

    jest.clearAllMocks();
  });

  describe('location', () => {
    it('should return a location by id', async () => {
      const locationId = MOCK_IDS.LOCATION_ID;
      MOCK_LOCATION_SERVICE.getById.mockResolvedValue(MOCK_LOCATION);

      const result = await resolver.location(locationId);

      expect(MOCK_LOCATION_SERVICE.getById).toHaveBeenCalledWith(locationId);
      expect(result).toEqual(MOCK_LOCATION);
    });

    it('should return null when location not found', async () => {
      const locationId = 'location_456';
      MOCK_LOCATION_SERVICE.getById.mockResolvedValue(null);

      const result = await resolver.location(locationId);

      expect(MOCK_LOCATION_SERVICE.getById).toHaveBeenCalledWith(locationId);
      expect(result).toBeNull();
    });
  });

  describe('locationBySlug', () => {
    it('should return a location by slug', async () => {
      const slug = 'test-location';
      MOCK_LOCATION_SERVICE.getBySlug.mockResolvedValue(MOCK_LOCATION);

      const result = await resolver.locationBySlug(slug);

      expect(MOCK_LOCATION_SERVICE.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(MOCK_LOCATION);
    });

    it('should return null when location not found by slug', async () => {
      const slug = 'non-existent-location';
      MOCK_LOCATION_SERVICE.getBySlug.mockResolvedValue(null);

      const result = await resolver.locationBySlug(slug);

      expect(MOCK_LOCATION_SERVICE.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toBeNull();
    });
  });

  describe('locations', () => {
    it('should return locations list with filters', async () => {
      const filters: LocationFilterInput = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [{ node: MOCK_LOCATION }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_LOCATION_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.locations(filters);

      expect(MOCK_LOCATION_SERVICE.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockConnection);
    });

    it('should return locations list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_LOCATION }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_LOCATION_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.locations();

      expect(MOCK_LOCATION_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createLocation', () => {
    it('should create a new location', async () => {
      const createdLocation = {
        ...MOCK_LOCATION,
        ...MOCK_CREATE_LOCATION_INPUT,
      };
      MOCK_LOCATION_SERVICE.create.mockResolvedValue(createdLocation);

      const result = await resolver.createLocation(
        MOCK_CREATE_LOCATION_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_LOCATION_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_LOCATION_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect(result).toEqual(createdLocation);
    });
  });

  describe('deleteLocation', () => {
    it('should delete a location successfully', async () => {
      const locationId = 'location_456';
      MOCK_LOCATION_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteLocation(locationId, MOCK_CONTEXT);

      expect(MOCK_LOCATION_SERVICE.delete).toHaveBeenCalledWith(
        locationId,
        'user',
      );
      expect(result).toBe(true);
    });

    it('should return false when location deletion fails', async () => {
      const locationId = 'location_456';
      MOCK_LOCATION_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteLocation(locationId, MOCK_CONTEXT);

      expect(MOCK_LOCATION_SERVICE.delete).toHaveBeenCalledWith(
        locationId,
        'user',
      );
      expect(result).toBe(false);
    });
  });

  describe('updateLocation', () => {
    it('should update a location successfully', async () => {
      const locationId = MOCK_IDS.LOCATION_ID;
      const updatedLocation = {
        ...MOCK_LOCATION,
        ...MOCK_UPDATE_LOCATION_INPUT,
      };
      MOCK_LOCATION_SERVICE.update.mockResolvedValue(updatedLocation);

      const result = await resolver.updateLocation(
        MOCK_UPDATE_LOCATION_INPUT,
        locationId,
        MOCK_CONTEXT,
      );

      expect(MOCK_LOCATION_SERVICE.update).toHaveBeenCalledWith(
        { ...MOCK_UPDATE_LOCATION_INPUT, updatedBy: MOCK_IDS.USER_ID },
        locationId,
      );
      expect(result).toEqual(updatedLocation);
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: MOCK_IDS.USER_ID, firstName: 'Creator' };
      const locationDocument = {
        ...MOCK_LOCATION,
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
        ...MOCK_LOCATION,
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
      const updater = { _id: MOCK_IDS.USER_ID_2, firstName: 'Updater' };
      const locationDocument = {
        ...MOCK_LOCATION,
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
        ...MOCK_LOCATION,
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
      for (let i = 0; i < result.length - 1; i++) {
        expect(
          result[i].name.localeCompare(result[i + 1].name),
        ).toBeLessThanOrEqual(0);
      }
    });
  });
});
