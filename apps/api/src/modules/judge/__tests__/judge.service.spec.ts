import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CREATE_JUDGE_INPUT,
  MOCK_IDS,
  MOCK_JUDGE,
  MOCK_JUDGE_2,
  MOCK_JUDGE_FILTER_INPUT,
  MOCK_JUDGE_MODEL,
  MOCK_UPDATE_JUDGE_INPUT,
} from 'src/mocks';
import { ResourceNotFoundError } from 'src/types/errors';
import * as createUniqueDocumentUtil from 'src/utils/createUniqueDocument';
import * as paginateWithFiltersUtil from 'src/utils/paginateWithFilters';
import { Judge } from '../judge.model';
import { JudgeService } from '../judge.service';

jest.mock('../../../utils/createUniqueDocument');
jest.mock('../../../utils/paginateWithFilters');

describe('JudgeService', () => {
  let service: JudgeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JudgeService,
        {
          provide: getModelToken(Judge.name),
          useValue: MOCK_JUDGE_MODEL,
        },
      ],
    }).compile();

    service = module.get<JudgeService>(JudgeService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new judge successfully', async () => {
      const input = {
        ...MOCK_CREATE_JUDGE_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      };

      const createUniqueDocumentSpy = jest
        .spyOn(createUniqueDocumentUtil, 'createUniqueDocument')
        .mockResolvedValue(MOCK_JUDGE as any);

      const result = await service.create(input);

      expect(createUniqueDocumentSpy).toHaveBeenCalledWith(
        MOCK_JUDGE_MODEL,
        input,
        'name',
        undefined,
        undefined,
      );
      expect(result).toEqual(MOCK_JUDGE);
    });

    it('should create a judge with session', async () => {
      const input = {
        ...MOCK_CREATE_JUDGE_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      };
      const mockSession = {} as any;

      const createUniqueDocumentSpy = jest
        .spyOn(createUniqueDocumentUtil, 'createUniqueDocument')
        .mockResolvedValue(MOCK_JUDGE as any);

      const result = await service.create(input, mockSession);

      expect(createUniqueDocumentSpy).toHaveBeenCalledWith(
        MOCK_JUDGE_MODEL,
        input,
        'name',
        undefined,
        mockSession,
      );
      expect(result).toEqual(MOCK_JUDGE);
    });

    it('should throw error when creating judge with duplicate name', async () => {
      const input = {
        ...MOCK_CREATE_JUDGE_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      };

      const error = new Error('Duplicate key error');
      jest
        .spyOn(createUniqueDocumentUtil, 'createUniqueDocument')
        .mockRejectedValue(error);

      await expect(service.create(input)).rejects.toThrow(error);
    });
  });

  describe('getById', () => {
    it('should get a judge by id', async () => {
      const result = await service.getById(MOCK_IDS.JUDGE_ID);

      expect(MOCK_JUDGE_MODEL.findById).toHaveBeenCalledWith(MOCK_IDS.JUDGE_ID);
      expect(result).toEqual(MOCK_JUDGE);
    });

    it('should get a judge by id with select fields', async () => {
      const selectFields = ['name'];
      const result = await service.getById(MOCK_IDS.JUDGE_ID, selectFields);

      expect(MOCK_JUDGE_MODEL.findById).toHaveBeenCalledWith(MOCK_IDS.JUDGE_ID);
      expect(result).toBeDefined();
    });

    it('should return null when judge not found', async () => {
      const result = await service.getById('jdg_nonexistent');

      expect(MOCK_JUDGE_MODEL.findById).toHaveBeenCalledWith('jdg_nonexistent');
      expect(result).toBeNull();
    });

    it('should handle select with empty array', async () => {
      const selectFields: string[] = [];
      const result = await service.getById(MOCK_IDS.JUDGE_ID, selectFields);

      expect(MOCK_JUDGE_MODEL.findById).toHaveBeenCalledWith(MOCK_IDS.JUDGE_ID);
      expect(result).toBeDefined();
    });
  });

  describe('update', () => {
    it('should update a judge successfully', async () => {
      MOCK_JUDGE_MODEL.findByIdAndUpdate.mockResolvedValue({
        ...MOCK_JUDGE,
        ...MOCK_UPDATE_JUDGE_INPUT,
      });

      const result = await service.update(
        MOCK_UPDATE_JUDGE_INPUT,
        MOCK_IDS.JUDGE_ID,
      );

      expect(MOCK_JUDGE_MODEL.findById).toHaveBeenCalledWith(MOCK_IDS.JUDGE_ID);
      expect(MOCK_JUDGE_MODEL.findByIdAndUpdate).toHaveBeenCalledWith(
        MOCK_IDS.JUDGE_ID,
        {
          ...MOCK_UPDATE_JUDGE_INPUT,
        },
        { new: true },
      );
      expect(result).toEqual({
        ...MOCK_JUDGE,
        ...MOCK_UPDATE_JUDGE_INPUT,
      });
    });

    it('should throw ResourceNotFoundError when judge not found', async () => {
      await expect(
        service.update(MOCK_UPDATE_JUDGE_INPUT, 'jdg_nonexistent'),
      ).rejects.toThrow(ResourceNotFoundError);
      await expect(
        service.update(MOCK_UPDATE_JUDGE_INPUT, 'jdg_nonexistent'),
      ).rejects.toThrow('Judge not found');
    });

    it('should update judge with partial data', async () => {
      const partialUpdate = {
        name: 'Partially Updated Judge',
        updatedBy: undefined,
      };

      MOCK_JUDGE_MODEL.findByIdAndUpdate.mockResolvedValue({
        ...MOCK_JUDGE,
        name: partialUpdate.name,
      });

      const result = await service.update(partialUpdate, MOCK_IDS.JUDGE_ID);

      expect(MOCK_JUDGE_MODEL.findByIdAndUpdate).toHaveBeenCalledWith(
        MOCK_IDS.JUDGE_ID,
        {
          ...partialUpdate,
        },
        { new: true },
      );
      expect(result.name).toBe(partialUpdate.name);
    });

    it('should handle database update errors', async () => {
      const error = new Error('Database update failed');
      MOCK_JUDGE_MODEL.findByIdAndUpdate.mockRejectedValue(error);

      await expect(
        service.update(MOCK_UPDATE_JUDGE_INPUT, MOCK_IDS.JUDGE_ID),
      ).rejects.toThrow(error);
    });
  });

  describe('list', () => {
    it('should return a paginated list of judges', async () => {
      const mockConnection = {
        edges: [
          { node: MOCK_JUDGE, cursor: 'cursor1' },
          { node: MOCK_JUDGE_2, cursor: 'cursor2' },
        ],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: 'cursor1',
          endCursor: 'cursor2',
        },
        totalCount: 2,
      };

      jest
        .spyOn(paginateWithFiltersUtil, 'paginateWithFilters')
        .mockResolvedValue(mockConnection as any);

      const result = await service.list(MOCK_JUDGE_FILTER_INPUT);

      expect(paginateWithFiltersUtil.paginateWithFilters).toHaveBeenCalledWith(
        MOCK_JUDGE_MODEL,
        MOCK_JUDGE_FILTER_INPUT,
      );
      expect(result).toEqual(mockConnection);
    });

    it('should return list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_JUDGE, cursor: 'cursor1' }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: 'cursor1',
          endCursor: 'cursor1',
        },
        totalCount: 1,
      };

      jest
        .spyOn(paginateWithFiltersUtil, 'paginateWithFilters')
        .mockResolvedValue(mockConnection as any);

      const result = await service.list({} as any);

      expect(paginateWithFiltersUtil.paginateWithFilters).toHaveBeenCalledWith(
        MOCK_JUDGE_MODEL,
        {},
      );
      expect(result).toEqual(mockConnection);
    });

    it('should return empty list when no judges found', async () => {
      const mockConnection = {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: null,
          endCursor: null,
        },
        totalCount: 0,
      };

      jest
        .spyOn(paginateWithFiltersUtil, 'paginateWithFilters')
        .mockResolvedValue(mockConnection as any);

      const result = await service.list(MOCK_JUDGE_FILTER_INPUT);

      expect(result).toEqual(mockConnection);
      expect(result.edges).toHaveLength(0);
    });

    it('should handle list with custom page and limit', async () => {
      const customFilters = {
        page: 2,
        limit: 5,
        sortBy: 'createdAt' as const,
        sortOrder: 'desc' as const,
      };

      const mockConnection = {
        edges: [{ node: MOCK_JUDGE_2, cursor: 'cursor1' }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: true,
          startCursor: 'cursor1',
          endCursor: 'cursor1',
        },
        totalCount: 6,
      };

      jest
        .spyOn(paginateWithFiltersUtil, 'paginateWithFilters')
        .mockResolvedValue(mockConnection as any);

      const result = await service.list(customFilters);

      expect(paginateWithFiltersUtil.paginateWithFilters).toHaveBeenCalledWith(
        MOCK_JUDGE_MODEL,
        customFilters,
      );
      expect(result).toEqual(mockConnection);
    });
  });

  describe('getByIds', () => {
    it('should return judges by ids', async () => {
      const ids = [MOCK_IDS.JUDGE_ID, MOCK_IDS.JUDGE_ID_2];

      const result = await service.getByIds(ids);

      expect(MOCK_JUDGE_MODEL.find).toHaveBeenCalledWith({
        _id: { $in: ids },
      });
      expect(result).toEqual([MOCK_JUDGE, MOCK_JUDGE_2]);
    });

    it('should return empty array when no judges found', async () => {
      MOCK_JUDGE_MODEL.find.mockImplementation(() => ({
        exec: async () => [],
      }));

      const result = await service.getByIds(['jdg_nonexistent']);

      expect(MOCK_JUDGE_MODEL.find).toHaveBeenCalledWith({
        _id: { $in: ['jdg_nonexistent'] },
      });
      expect(result).toEqual([]);
    });

    it('should handle single id in array', async () => {
      MOCK_JUDGE_MODEL.find.mockImplementation(() => ({
        exec: async () => [MOCK_JUDGE],
      }));

      const result = await service.getByIds([MOCK_IDS.JUDGE_ID]);

      expect(MOCK_JUDGE_MODEL.find).toHaveBeenCalledWith({
        _id: { $in: [MOCK_IDS.JUDGE_ID] },
      });
      expect(result).toEqual([MOCK_JUDGE]);
    });

    it('should handle empty array', async () => {
      MOCK_JUDGE_MODEL.find.mockImplementation(() => ({
        exec: async () => [],
      }));

      const result = await service.getByIds([]);

      expect(MOCK_JUDGE_MODEL.find).toHaveBeenCalledWith({
        _id: { $in: [] },
      });
      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      const error = new Error('Database query failed');
      MOCK_JUDGE_MODEL.find.mockImplementation(() => ({
        exec: async () => {
          throw error;
        },
      }));

      await expect(service.getByIds([MOCK_IDS.JUDGE_ID])).rejects.toThrow(
        error,
      );
    });
  });
});
