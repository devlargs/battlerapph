import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_CONTEXT,
  MOCK_CREATE_EMCEE_INPUT,
  MOCK_EMCEE,
  MOCK_EMCEE_SERVICE,
  MOCK_IDS,
  MOCK_UPDATE_EMCEE_INPUT,
} from '../../../mocks';
import { BattleRecordService } from '../../battle-record/battle-record.service';
import { EmceeResolver } from '../emcee.resolver';
import { EmceeService } from '../emcee.service';

describe('EmceeResolver', () => {
  let resolver: EmceeResolver;
  let mockBattleRecordService: any;

  beforeEach(async () => {
    mockBattleRecordService = {
      emceeStats: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmceeResolver,
        {
          provide: EmceeService,
          useValue: MOCK_EMCEE_SERVICE,
        },
        {
          provide: BattleRecordService,
          useValue: mockBattleRecordService,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<EmceeResolver>(EmceeResolver);

    jest.clearAllMocks();
  });

  describe('emcee', () => {
    it('should return an emcee by id', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      MOCK_EMCEE_SERVICE.getById.mockResolvedValue(MOCK_EMCEE);

      const result = await resolver.emcee(emceeId as any);

      expect(MOCK_EMCEE_SERVICE.getById).toHaveBeenCalledWith(emceeId);
      expect(result).toEqual(MOCK_EMCEE);
    });

    it('should return null when emcee not found', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID_2;
      MOCK_EMCEE_SERVICE.getById.mockResolvedValue(null);

      const result = await resolver.emcee(emceeId as any);

      expect(MOCK_EMCEE_SERVICE.getById).toHaveBeenCalledWith(emceeId);
      expect(result).toBeNull();
    });
  });

  describe('emcees', () => {
    it('should return emcees list with filters', async () => {
      const filters = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [{ node: MOCK_EMCEE }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_EMCEE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.emcees(filters);

      expect(MOCK_EMCEE_SERVICE.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockConnection);
    });

    it('should return emcees list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_EMCEE }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_EMCEE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.emcees();

      expect(MOCK_EMCEE_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createEmcee', () => {
    it('should create a new emcee', async () => {
      const createdEmcee = { ...MOCK_EMCEE, ...MOCK_CREATE_EMCEE_INPUT };
      MOCK_EMCEE_SERVICE.create.mockResolvedValue(createdEmcee);

      const result = await resolver.createEmcee(
        MOCK_CREATE_EMCEE_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_EMCEE_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_EMCEE_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect(result).toEqual(createdEmcee);
    });
  });

  describe('deleteEmcee', () => {
    it('should delete an emcee successfully', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      MOCK_EMCEE_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteEmcee(emceeId as any, MOCK_CONTEXT);

      expect(MOCK_EMCEE_SERVICE.delete).toHaveBeenCalledWith(
        emceeId,
        MOCK_CONTEXT.req.user.email,
      );
      expect(result).toBe(true);
    });

    it('should return false when emcee deletion fails', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      MOCK_EMCEE_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteEmcee(emceeId as any, MOCK_CONTEXT);

      expect(MOCK_EMCEE_SERVICE.delete).toHaveBeenCalledWith(
        emceeId,
        MOCK_CONTEXT.req.user.email,
      );
      expect(result).toBe(false);
    });
  });

  describe('updateEmcee', () => {
    it('should update an emcee successfully', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const updatedEmcee = { ...MOCK_EMCEE, ...MOCK_UPDATE_EMCEE_INPUT };
      MOCK_EMCEE_SERVICE.update.mockResolvedValue(updatedEmcee);

      const result = await resolver.updateEmcee(
        MOCK_UPDATE_EMCEE_INPUT,
        emceeId as any,
        MOCK_CONTEXT,
      );

      expect(MOCK_EMCEE_SERVICE.update).toHaveBeenCalledWith(
        { ...MOCK_UPDATE_EMCEE_INPUT, updatedBy: MOCK_IDS.USER_ID },
        emceeId,
      );
      expect(result).toEqual(updatedEmcee);
    });
  });

  describe('getEmceeBySlug', () => {
    it('should return an emcee by slug', async () => {
      const slug = 'test-emcee';
      MOCK_EMCEE_SERVICE.getBySlug.mockResolvedValue(MOCK_EMCEE);

      const result = await resolver.getEmceeBySlug(slug);

      expect(MOCK_EMCEE_SERVICE.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(MOCK_EMCEE);
    });

    it('should return null when emcee not found by slug', async () => {
      const slug = 'non-existent-emcee';
      MOCK_EMCEE_SERVICE.getBySlug.mockResolvedValue(null);

      const result = await resolver.getEmceeBySlug(slug);

      expect(MOCK_EMCEE_SERVICE.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toBeNull();
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: MOCK_IDS.USER_ID, firstName: 'Creator' };
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = creator;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(creator);
    });

    it('should return null when createdBy is null', async () => {
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      const updater = { _id: MOCK_IDS.USER_ID_2, firstName: 'Updater' };
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = updater;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(updater);
    });

    it('should return null when updatedBy is null', async () => {
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('wins', () => {
    it('should return emcee wins from battle record stats', async () => {
      const emceeDocument = { _id: MOCK_IDS.EMCEE_ID };
      const mockStats = { overall: { wins: 15 } };
      mockBattleRecordService.emceeStats.mockResolvedValue(mockStats);

      const result = await resolver.wins(emceeDocument as any);

      expect(mockBattleRecordService.emceeStats).toHaveBeenCalledWith(
        MOCK_IDS.EMCEE_ID,
      );
      expect(result).toBe(15);
    });
  });

  describe('losses', () => {
    it('should return emcee losses from battle record stats', async () => {
      const emceeDocument = { _id: MOCK_IDS.EMCEE_ID };
      const mockStats = { overall: { losses: 5 } };
      mockBattleRecordService.emceeStats.mockResolvedValue(mockStats);

      const result = await resolver.losses(emceeDocument as any);

      expect(mockBattleRecordService.emceeStats).toHaveBeenCalledWith(
        MOCK_IDS.EMCEE_ID,
      );
      expect(result).toBe(5);
    });
  });

  describe('winRate', () => {
    it('should return emcee win rate from battle record stats', async () => {
      const emceeDocument = { _id: MOCK_IDS.EMCEE_ID };
      const mockStats = { overall: { winRate: 75.0 } };
      mockBattleRecordService.emceeStats.mockResolvedValue(mockStats);

      const result = await resolver.winRate(emceeDocument as any);

      expect(mockBattleRecordService.emceeStats).toHaveBeenCalledWith(
        MOCK_IDS.EMCEE_ID,
      );
      expect(result).toBe(75.0);
    });
  });

  describe('getEmceesById', () => {
    it('should return emcees by ids', async () => {
      const ids = [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2];
      const mockEmcees = [
        MOCK_EMCEE,
        { ...MOCK_EMCEE, _id: MOCK_IDS.EMCEE_ID_2 },
      ];
      MOCK_EMCEE_SERVICE.getByIds.mockResolvedValue(mockEmcees);

      const result = await resolver.getEmceesById(ids);

      expect(MOCK_EMCEE_SERVICE.getByIds).toHaveBeenCalledWith(ids);
      expect(result).toEqual(mockEmcees);
    });

    it('should throw ValidationError when emcee IDs do not have correct prefix', async () => {
      const ids = [MOCK_IDS.EMCEE_ID, 'invalid-id', 'another-invalid'];

      let error;
      try {
        await resolver.getEmceesById(ids);
      } catch (e) {
        error = e;
      }

      expect(error).toBeDefined();
      expect(error.message).toContain('Invalid emcee IDs');
      expect(error.message).toContain('invalid-id, another-invalid');
      expect(MOCK_EMCEE_SERVICE.getByIds).not.toHaveBeenCalled();
    });

    it('should throw ValidationError for all invalid IDs', async () => {
      const ids = ['user_123', 'battle_456'];

      let error;
      try {
        await resolver.getEmceesById(ids);
      } catch (e) {
        error = e;
      }

      expect(error).toBeDefined();
      expect(error.message).toContain('Invalid emcee IDs');
      expect(error.message).toContain('user_123, battle_456');
      expect(MOCK_EMCEE_SERVICE.getByIds).not.toHaveBeenCalled();
    });
  });

  describe('reppin', () => {
    it('should populate and return reppin array', async () => {
      const mockReppin = [
        { _id: 'rpn_1', name: 'Reppin 1' },
        { _id: 'rpn_2', name: 'Reppin 2' },
      ];
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.reppin = mockReppin;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.reppin(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'reppin',
        model: 'Reppin',
      });
      expect(result).toEqual(mockReppin);
    });

    it('should return empty array when reppin is null', async () => {
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.reppin = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.reppin(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'reppin',
        model: 'Reppin',
      });
      expect(result).toEqual([]);
    });

    it('should return empty array when reppin is undefined', async () => {
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.reppin = undefined;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.reppin(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'reppin',
        model: 'Reppin',
      });
      expect(result).toEqual([]);
    });
  });

  describe('techniques', () => {
    it('should populate and return techniques array', async () => {
      const mockTechniques = [
        { _id: 'tch_1', name: 'Technique 1' },
        { _id: 'tch_2', name: 'Technique 2' },
      ];
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.techniques = mockTechniques;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.techniques(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'techniques',
        model: 'Technique',
      });
      expect(result).toEqual(mockTechniques);
    });

    it('should return empty array when techniques is null', async () => {
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.techniques = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.techniques(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'techniques',
        model: 'Technique',
      });
      expect(result).toEqual([]);
    });

    it('should return empty array when techniques is undefined', async () => {
      const emceeDocument = {
        ...MOCK_EMCEE,
        populate: jest.fn().mockImplementation(function () {
          this.techniques = undefined;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.techniques(emceeDocument as any);

      expect(emceeDocument.populate).toHaveBeenCalledWith({
        path: 'techniques',
        model: 'Technique',
      });
      expect(result).toEqual([]);
    });
  });

  describe('image', () => {
    it('should return image URL from image resolver', async () => {
      const emceeDocument = {
        ...MOCK_EMCEE,
        image: 'test-image.jpg',
        imageBlurHash: 'test-blur-hash',
      };

      const result = await resolver.image(emceeDocument as any);

      expect(result).toBeDefined();
    });

    it('should return null when emcee has no image', async () => {
      const emceeDocument = {
        ...MOCK_EMCEE,
        image: null,
        imageBlurHash: null,
      };

      const result = await resolver.image(emceeDocument as any);

      expect(result).toBeDefined();
    });
  });
});
