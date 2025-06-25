import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CREATE_CREATOR_INPUT,
  MOCK_CREATOR,
  MOCK_CREATOR_MODEL,
  MOCK_IDS,
  MOCK_UPDATE_CREATOR_INPUT,
} from '../../../mocks';
import { ResourceNotFoundError } from '../../../types/errors';
import { Creator } from '../creator.model';
import { CreatorService } from '../creator.service';

describe('CreatorService', () => {
  let service: CreatorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreatorService,
        {
          provide: getModelToken(Creator.name),
          useValue: MOCK_CREATOR_MODEL,
        },
      ],
    }).compile();

    service = module.get<CreatorService>(CreatorService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new creator', async () => {
      const saveMock = jest.fn().mockResolvedValue(MOCK_CREATOR);
      const newCreator = { save: saveMock };
      MOCK_CREATOR_MODEL.mockReturnValue(newCreator);

      const result = await service.create(MOCK_CREATE_CREATOR_INPUT);

      expect(MOCK_CREATOR_MODEL).toHaveBeenCalledWith(
        MOCK_CREATE_CREATOR_INPUT,
      );
      expect(saveMock).toHaveBeenCalled();
      expect(result).toEqual(MOCK_CREATOR);
    });
  });

  describe('getById', () => {
    it('should return a creator by id', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      const mockExec = jest.fn().mockResolvedValue(MOCK_CREATOR);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_CREATOR_MODEL.findById.mockReturnValue({ select: mockSelect });

      const result = await service.getById(creatorId as any);

      expect(MOCK_CREATOR_MODEL.findById).toHaveBeenCalledWith(creatorId);
      expect(mockSelect).toHaveBeenCalledWith('');
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_CREATOR);
    });

    it('should return a creator by id with select fields', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      const selectFields = ['firstName', 'lastName'];
      const mockExec = jest.fn().mockResolvedValue(MOCK_CREATOR);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_CREATOR_MODEL.findById.mockReturnValue({ select: mockSelect });

      const result = await service.getById(creatorId as any, selectFields);

      expect(MOCK_CREATOR_MODEL.findById).toHaveBeenCalledWith(creatorId);
      expect(mockSelect).toHaveBeenCalledWith(selectFields);
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_CREATOR);
    });
  });

  describe('delete', () => {
    it('should delete a creator successfully', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      MOCK_CREATOR_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete(creatorId as any);

      expect(MOCK_CREATOR_MODEL.deleteOne).toHaveBeenCalledWith({
        _id: creatorId,
      });
      expect(result).toBe(true);
    });

    it('should return false when creator deletion fails', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      MOCK_CREATOR_MODEL.deleteOne.mockResolvedValue({ deletedCount: 0 });

      const result = await service.delete(creatorId as any);

      expect(MOCK_CREATOR_MODEL.deleteOne).toHaveBeenCalledWith({
        _id: creatorId,
      });
      expect(result).toBe(false);
    });
  });

  describe('list', () => {
    it('should return creators list with filters', async () => {
      const filters = { first: 10, after: 'cursor123' };
      const mockConnection = {
        edges: [{ node: MOCK_CREATOR }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: true,
          startCursor: MOCK_IDS.CREATOR_ID,
          endCursor: MOCK_IDS.CREATOR_ID,
          totalCount: 5,
          totalPages: 1,
        },
      };

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
    });
  });

  describe('update', () => {
    it('should update a creator successfully', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      const updatedCreator = { ...MOCK_CREATOR, ...MOCK_UPDATE_CREATOR_INPUT };
      const mockExec = jest.fn().mockResolvedValue(MOCK_CREATOR);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_CREATOR_MODEL.findById.mockReturnValue({ select: mockSelect });
      MOCK_CREATOR_MODEL.findOneAndUpdate.mockResolvedValue(updatedCreator);

      const result = await service.update(
        MOCK_UPDATE_CREATOR_INPUT,
        creatorId as any,
      );

      expect(MOCK_CREATOR_MODEL.findById).toHaveBeenCalledWith(creatorId);
      expect(MOCK_CREATOR_MODEL.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: creatorId },
        MOCK_UPDATE_CREATOR_INPUT,
        { new: true },
      );
      expect(result).toEqual(updatedCreator);
    });

    it('should throw ResourceNotFoundError when creator not found', async () => {
      const creatorId = MOCK_IDS.CREATOR_ID;
      const mockExec = jest.fn().mockResolvedValue(null);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_CREATOR_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(MOCK_UPDATE_CREATOR_INPUT, creatorId as any),
      ).rejects.toThrow(ResourceNotFoundError);

      expect(MOCK_CREATOR_MODEL.findById).toHaveBeenCalledWith(creatorId);
      expect(MOCK_CREATOR_MODEL.findOneAndUpdate).not.toHaveBeenCalled();
    });
  });

  describe('countDocuments', () => {
    it('should count all creators', async () => {
      MOCK_CREATOR_MODEL.countDocuments.mockResolvedValue(5);

      const result = await service.countDocuments();

      expect(MOCK_CREATOR_MODEL.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(5);
    });

    it('should count creators with image filter', async () => {
      MOCK_CREATOR_MODEL.countDocuments.mockResolvedValue(3);

      const result = await service.countDocuments(true);

      expect(MOCK_CREATOR_MODEL.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(3);
    });
  });
});
