import { ValidationError } from '@nestjs/apollo';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONTEXT,
  MOCK_CREATE_JUDGE_INPUT,
  MOCK_IDS,
  MOCK_JUDGE,
  MOCK_JUDGE_2,
  MOCK_JUDGE_FILTER_INPUT,
  MOCK_JUDGE_SERVICE,
  MOCK_UPDATE_JUDGE_INPUT,
} from 'src/mocks';
import { JudgeResolver } from '../judge.resolver';
import { JudgeService } from '../judge.service';

describe('JudgeResolver', () => {
  let resolver: JudgeResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JudgeResolver,
        {
          provide: JudgeService,
          useValue: MOCK_JUDGE_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<JudgeResolver>(JudgeResolver);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });

  describe('judges', () => {
    it('should return a list of judges with filters', async () => {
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

      MOCK_JUDGE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.judges(MOCK_JUDGE_FILTER_INPUT);

      expect(MOCK_JUDGE_SERVICE.list).toHaveBeenCalledWith(
        MOCK_JUDGE_FILTER_INPUT,
      );
      expect(result).toEqual(mockConnection);
    });

    it('should return a list of judges without filters', async () => {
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

      MOCK_JUDGE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.judges();

      expect(MOCK_JUDGE_SERVICE.list).toHaveBeenCalledWith(undefined);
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

      MOCK_JUDGE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.judges(MOCK_JUDGE_FILTER_INPUT);

      expect(MOCK_JUDGE_SERVICE.list).toHaveBeenCalledWith(
        MOCK_JUDGE_FILTER_INPUT,
      );
      expect(result).toEqual(mockConnection);
    });

    it('should handle pagination correctly', async () => {
      const filters = {
        page: 2,
        limit: 10,
        sortBy: 'name' as const,
        sortOrder: 'asc' as const,
      };

      const mockConnection = {
        edges: [{ node: MOCK_JUDGE_2, cursor: 'cursor1' }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: true,
          startCursor: 'cursor1',
          endCursor: 'cursor1',
        },
        totalCount: 11,
      };

      MOCK_JUDGE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.judges(filters);

      expect(MOCK_JUDGE_SERVICE.list).toHaveBeenCalledWith(filters);
      expect(result.pageInfo.hasPreviousPage).toBe(true);
    });
  });

  describe('createJudge', () => {
    it('should create a new judge', async () => {
      const createdJudge = { ...MOCK_JUDGE, ...MOCK_CREATE_JUDGE_INPUT };
      MOCK_JUDGE_SERVICE.create.mockResolvedValue(createdJudge);

      const result = await resolver.createJudge(
        MOCK_CREATE_JUDGE_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_JUDGE_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_JUDGE_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect(result).toEqual(createdJudge);
    });

    it('should create judge with user context', async () => {
      const customContext = {
        ...MOCK_CONTEXT,
        req: {
          ...MOCK_CONTEXT.req,
          user: {
            ...MOCK_CONTEXT.req.user,
            id: MOCK_IDS.USER_ID_2,
          },
        },
      } as typeof MOCK_CONTEXT;

      const createdJudge = { ...MOCK_JUDGE, ...MOCK_CREATE_JUDGE_INPUT };
      MOCK_JUDGE_SERVICE.create.mockResolvedValue(createdJudge);

      const result = await resolver.createJudge(
        MOCK_CREATE_JUDGE_INPUT,
        customContext,
      );

      expect(MOCK_JUDGE_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_JUDGE_INPUT,
        createdBy: MOCK_IDS.USER_ID_2,
      });
      expect(result).toEqual(createdJudge);
    });

    it('should handle creation errors', async () => {
      const error = new Error('Duplicate judge name');
      MOCK_JUDGE_SERVICE.create.mockRejectedValue(error);

      await expect(
        resolver.createJudge(MOCK_CREATE_JUDGE_INPUT, MOCK_CONTEXT),
      ).rejects.toThrow(error);
    });

    it('should create judge with different names', async () => {
      const customInput = {
        name: 'Another Professional Judge',
      };

      const createdJudge = {
        ...MOCK_JUDGE,
        name: customInput.name,
        slug: 'another-professional-judge',
      };

      MOCK_JUDGE_SERVICE.create.mockResolvedValue(createdJudge);

      const result = await resolver.createJudge(customInput, MOCK_CONTEXT);

      expect(MOCK_JUDGE_SERVICE.create).toHaveBeenCalledWith({
        ...customInput,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect((result as any).name).toBe(customInput.name);
    });
  });

  describe('updateJudge', () => {
    it('should update a judge successfully', async () => {
      const updatedJudge = { ...MOCK_JUDGE, ...MOCK_UPDATE_JUDGE_INPUT };
      MOCK_JUDGE_SERVICE.update.mockResolvedValue(updatedJudge);

      const result = await resolver.updateJudge(
        MOCK_UPDATE_JUDGE_INPUT,
        MOCK_IDS.JUDGE_ID,
      );

      expect(MOCK_JUDGE_SERVICE.update).toHaveBeenCalledWith(
        MOCK_UPDATE_JUDGE_INPUT,
        MOCK_IDS.JUDGE_ID,
      );
      expect(result).toEqual(updatedJudge);
    });

    it('should update judge with partial data', async () => {
      const partialUpdate = {
        name: 'Partially Updated Judge',
        updatedBy: undefined,
      };

      const updatedJudge = { ...MOCK_JUDGE, name: partialUpdate.name };
      MOCK_JUDGE_SERVICE.update.mockResolvedValue(updatedJudge);

      const result = await resolver.updateJudge(
        partialUpdate,
        MOCK_IDS.JUDGE_ID,
      );

      expect(MOCK_JUDGE_SERVICE.update).toHaveBeenCalledWith(
        partialUpdate,
        MOCK_IDS.JUDGE_ID,
      );
      expect(result.name).toBe(partialUpdate.name);
    });

    it('should handle update errors', async () => {
      const error = new Error('Judge not found');
      MOCK_JUDGE_SERVICE.update.mockRejectedValue(error);

      await expect(
        resolver.updateJudge(MOCK_UPDATE_JUDGE_INPUT, MOCK_IDS.JUDGE_ID),
      ).rejects.toThrow(error);
    });

    it('should update judge with different ID', async () => {
      const updatedJudge = { ...MOCK_JUDGE_2, ...MOCK_UPDATE_JUDGE_INPUT };
      MOCK_JUDGE_SERVICE.update.mockResolvedValue(updatedJudge);

      const result = await resolver.updateJudge(
        MOCK_UPDATE_JUDGE_INPUT,
        MOCK_IDS.JUDGE_ID_2,
      );

      expect(MOCK_JUDGE_SERVICE.update).toHaveBeenCalledWith(
        MOCK_UPDATE_JUDGE_INPUT,
        MOCK_IDS.JUDGE_ID_2,
      );
      expect(result).toEqual(updatedJudge);
    });

    it('should update only name field', async () => {
      const nameOnlyUpdate = {
        name: 'Name Only Update',
        updatedBy: undefined,
      };

      const updatedJudge = { ...MOCK_JUDGE, name: nameOnlyUpdate.name };
      MOCK_JUDGE_SERVICE.update.mockResolvedValue(updatedJudge);

      const result = await resolver.updateJudge(
        nameOnlyUpdate,
        MOCK_IDS.JUDGE_ID,
      );

      expect(MOCK_JUDGE_SERVICE.update).toHaveBeenCalledWith(
        nameOnlyUpdate,
        MOCK_IDS.JUDGE_ID,
      );
      expect(result.name).toBe(nameOnlyUpdate.name);
    });
  });

  describe('getJudgesById', () => {
    it('should return judges by valid IDs', async () => {
      const ids = [MOCK_IDS.JUDGE_ID, MOCK_IDS.JUDGE_ID_2];
      MOCK_JUDGE_SERVICE.getByIds.mockResolvedValue([MOCK_JUDGE, MOCK_JUDGE_2]);

      const result = await resolver.getJudgesById(ids);

      expect(MOCK_JUDGE_SERVICE.getByIds).toHaveBeenCalledWith(ids);
      expect(result).toEqual([MOCK_JUDGE, MOCK_JUDGE_2]);
    });

    it('should return single judge by ID', async () => {
      const ids = [MOCK_IDS.JUDGE_ID];
      MOCK_JUDGE_SERVICE.getByIds.mockResolvedValue([MOCK_JUDGE]);

      const result = await resolver.getJudgesById(ids);

      expect(MOCK_JUDGE_SERVICE.getByIds).toHaveBeenCalledWith(ids);
      expect(result).toEqual([MOCK_JUDGE]);
    });

    it('should throw ValidationError for invalid judge ID prefix', () => {
      const invalidIds = ['invalid_id', 'emc_123'];

      expect(() => resolver.getJudgesById(invalidIds)).toThrow(ValidationError);
      expect(() => resolver.getJudgesById(invalidIds)).toThrow(
        "Invalid judge IDs: invalid_id, emc_123. Judge IDs must start with 'jdg'",
      );
    });

    it('should throw ValidationError for single invalid ID', () => {
      const invalidIds = ['usr_123'];

      expect(() => resolver.getJudgesById(invalidIds)).toThrow(ValidationError);
      expect(() => resolver.getJudgesById(invalidIds)).toThrow(
        "Invalid judge IDs: usr_123. Judge IDs must start with 'jdg'",
      );
    });

    it('should throw ValidationError for mixed valid and invalid IDs', () => {
      const mixedIds = [MOCK_IDS.JUDGE_ID, 'invalid_id', MOCK_IDS.JUDGE_ID_2];

      expect(() => resolver.getJudgesById(mixedIds)).toThrow(ValidationError);
      expect(() => resolver.getJudgesById(mixedIds)).toThrow(
        'Invalid judge IDs: invalid_id',
      );
    });

    it('should pass validation for multiple valid IDs', async () => {
      const validIds = [
        MOCK_IDS.JUDGE_ID,
        MOCK_IDS.JUDGE_ID_2,
        'jdg_789',
        'jdg_101',
      ];
      MOCK_JUDGE_SERVICE.getByIds.mockResolvedValue([MOCK_JUDGE, MOCK_JUDGE_2]);

      const result = await resolver.getJudgesById(validIds);

      expect(MOCK_JUDGE_SERVICE.getByIds).toHaveBeenCalledWith(validIds);
      expect(result).toBeDefined();
    });

    it('should return empty array when no judges found for valid IDs', async () => {
      const ids = ['jdg_999'];
      MOCK_JUDGE_SERVICE.getByIds.mockResolvedValue([]);

      const result = await resolver.getJudgesById(ids);

      expect(MOCK_JUDGE_SERVICE.getByIds).toHaveBeenCalledWith(ids);
      expect(result).toEqual([]);
    });

    it('should handle service errors', async () => {
      const ids = [MOCK_IDS.JUDGE_ID];
      const error = new Error('Database error');
      MOCK_JUDGE_SERVICE.getByIds.mockRejectedValue(error);

      await expect(resolver.getJudgesById(ids)).rejects.toThrow(error);
    });

    it('should validate IDs before calling service', () => {
      const invalidIds = ['emc_123', 'evt_456'];

      expect(() => resolver.getJudgesById(invalidIds)).toThrow();
      expect(MOCK_JUDGE_SERVICE.getByIds).not.toHaveBeenCalled();
    });

    it('should correctly identify valid judge ID prefixes', async () => {
      const validIds = ['jdg_abc123', 'jdg_def456'];
      MOCK_JUDGE_SERVICE.getByIds.mockResolvedValue([MOCK_JUDGE]);

      await resolver.getJudgesById(validIds);

      expect(MOCK_JUDGE_SERVICE.getByIds).toHaveBeenCalledWith(validIds);
    });
  });
});
