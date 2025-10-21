import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_CONTEXT,
  MOCK_CREATE_CREATOR_INPUT,
  MOCK_CREATOR,
  MOCK_CREATOR_SERVICE,
  MOCK_IDS,
  MOCK_UPDATE_CREATOR_INPUT,
} from '../../../mocks';
import { CreatorResolver } from '../creator.resolver';
import { CreatorService } from '../creator.service';

describe('CreatorResolver', () => {
  let resolver: CreatorResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreatorResolver,
        {
          provide: CreatorService,
          useValue: MOCK_CREATOR_SERVICE,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<CreatorResolver>(CreatorResolver);

    jest.clearAllMocks();
  });

  describe('creator', () => {
    it('should return a creator by id', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      MOCK_CREATOR_SERVICE.getById.mockResolvedValue(MOCK_CREATOR);

      const result = await resolver.creator(creatorId as any);

      expect(MOCK_CREATOR_SERVICE.getById).toHaveBeenCalledWith(creatorId);
      expect(result).toEqual(MOCK_CREATOR);
    });

    it('should return null when creator not found', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID_2;
      MOCK_CREATOR_SERVICE.getById.mockResolvedValue(null);

      const result = await resolver.creator(creatorId as any);

      expect(MOCK_CREATOR_SERVICE.getById).toHaveBeenCalledWith(creatorId);
      expect(result).toBeNull();
    });
  });

  describe('creators', () => {
    it('should return creators list with filters', async () => {
      const filters = { first: 10, after: 'cursor123' };
      const mockConnection = {
        edges: [{ node: MOCK_CREATOR }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_CREATOR_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.creators(filters);

      expect(MOCK_CREATOR_SERVICE.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockConnection);
    });

    it('should return creators list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_CREATOR }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_CREATOR_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.creators();

      expect(MOCK_CREATOR_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createCreator', () => {
    it('should create a new creator', async () => {
      const createdCreator = { ...MOCK_CREATOR, ...MOCK_CREATE_CREATOR_INPUT };
      MOCK_CREATOR_SERVICE.create.mockResolvedValue(createdCreator);

      const result = await resolver.createCreator(
        MOCK_CREATE_CREATOR_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_CREATOR_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_CREATOR_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect(result).toEqual(createdCreator);
    });
  });

  describe('deleteCreator', () => {
    it('should delete a creator successfully', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      MOCK_CREATOR_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteCreator(creatorId as any);

      expect(MOCK_CREATOR_SERVICE.delete).toHaveBeenCalledWith(creatorId);
      expect(result).toBe(true);
    });

    it('should return false when creator deletion fails', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      MOCK_CREATOR_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteCreator(creatorId as any);

      expect(MOCK_CREATOR_SERVICE.delete).toHaveBeenCalledWith(creatorId);
      expect(result).toBe(false);
    });
  });

  describe('updateCreator', () => {
    it('should update a creator successfully', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      const updatedCreator = { ...MOCK_CREATOR, ...MOCK_UPDATE_CREATOR_INPUT };
      MOCK_CREATOR_SERVICE.update.mockResolvedValue(updatedCreator);

      const result = await resolver.updateCreator(
        MOCK_UPDATE_CREATOR_INPUT,
        creatorId as any,
        MOCK_CONTEXT,
      );

      expect(MOCK_CREATOR_SERVICE.update).toHaveBeenCalledWith(
        { ...MOCK_UPDATE_CREATOR_INPUT, updatedBy: MOCK_IDS.USER_ID },
        creatorId,
      );
      expect(result).toEqual(updatedCreator);
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: MOCK_IDS.USER_ID, firstName: 'Creator' };
      const creatorDocument = {
        ...MOCK_CREATOR,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = creator;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(creatorDocument as any);

      expect(creatorDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(creator);
    });

    it('should return null when createdBy is null', async () => {
      const creatorDocument = {
        ...MOCK_CREATOR,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(creatorDocument as any);

      expect(creatorDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      const updater = { _id: MOCK_IDS.USER_ID_2, firstName: 'Updater' };
      const creatorDocument = {
        ...MOCK_CREATOR,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = updater;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(creatorDocument as any);

      expect(creatorDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(updater);
    });

    it('should return null when updatedBy is null', async () => {
      const creatorDocument = {
        ...MOCK_CREATOR,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(creatorDocument as any);

      expect(creatorDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('image', () => {
    it('should resolve image URL', () => {
      const creatorDocument = {
        ...MOCK_CREATOR,
        image: 'development/creator/profile-image-123.jpg',
      };

      MOCK_CONFIG_SERVICE.get.mockReturnValue('https://cdn.example.com');

      const result = resolver.image(creatorDocument as any);

      expect(result).toBeDefined();
    });

    it('should handle creator with no image', () => {
      const creatorDocument = {
        ...MOCK_CREATOR,
        image: null,
      };

      const result = resolver.image(creatorDocument as any);

      expect(result).toBeDefined();
    });
  });
});
