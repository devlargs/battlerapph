import { getConnectionToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_BATTLE,
  MOCK_BATTLE_2,
  MOCK_BATTLE_FILTER_INPUT,
  MOCK_BATTLE_MODEL,
  MOCK_CREATE_BATTLE_INPUT,
  MOCK_CREATE_BATTLE_PROMO_INPUT,
  MOCK_IDS,
  MOCK_S3_SERVICE,
  MOCK_UPDATE_BATTLE_INPUT,
} from '../../../mocks';
import { ValidationError } from '../../../types/errors';
import { BattleRecordService } from '../../battle-record/battle-record.service';
import { EventService } from '../../event/event.service';
import { S3Service } from '../../s3/s3.service';
import { BattleType, VerseStatus } from '../battle.enum';
import { BattleService } from '../battle.service';

describe('BattleService', () => {
  let service: BattleService;
  let mockBattleRecordService: any;
  let mockEventService: any;
  let mockConnection: any;

  beforeEach(async () => {
    mockBattleRecordService = {
      create: jest.fn(),
      getByBattleId: jest.fn(),
      updateByBattleId: jest.fn(),
    };

    mockEventService = {
      getById: jest.fn(),
      updateBattleCount: jest.fn(),
    };

    mockConnection = {
      startSession: jest.fn().mockReturnValue({
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BattleService,
        {
          provide: 'Battle',
          useValue: MOCK_BATTLE_MODEL,
        },
        {
          provide: S3Service,
          useValue: MOCK_S3_SERVICE,
        },
        {
          provide: BattleRecordService,
          useValue: mockBattleRecordService,
        },
        {
          provide: EventService,
          useValue: mockEventService,
        },
        {
          provide: getConnectionToken(),
          useValue: mockConnection,
        },
      ],
    }).compile();

    service = module.get<BattleService>(BattleService);

    jest.clearAllMocks();
  });

  describe('validateInput', () => {
    it('should throw ValidationError when winners not provided for non-promo battle', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        promo: false,
        winners: [],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'Winners must be provided when promo is not true',
      );
    });

    it('should throw ValidationError for invalid battle type emcee count', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.ONE_VS_ONE,
        emcees: [MOCK_IDS.EMCEE_ID],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '1 on 1 battle must have exactly 2 emcees',
      );
    });

    it('should throw ValidationError for invalid TWO_VS_TWO emcee count', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.TWO_VS_TWO,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '2 on 2 battle must have exactly 4 emcees',
      );
    });

    it('should throw ValidationError for invalid winner count', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.ONE_VS_ONE,
        winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '1 on 1 battle must have exactly 1 winner',
      );
    });

    it('should throw ValidationError for invalid winners not in emcees', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        winners: [MOCK_IDS.EMCEE_ID_3],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'All winners must be included in the emcees array',
      );
    });

    it('should throw ValidationError for promo battle with winners', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_PROMO_INPUT,
        promo: true,
        winners: [MOCK_IDS.EMCEE_ID],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'Promo battles cannot have winners',
      );
    });

    it('should throw ValidationError for invalid event ID', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        event: 'invalid-event-id',
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'Event IDs must start with',
      );
    });

    it('should throw ValidationError for invalid emcee ID', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        emcees: ['invalid-emcee-id', 'another-invalid-id'],
        winners: [],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'Emcee IDs must start with',
      );
    });

    it('should throw ValidationError for invalid YouTube URL', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        youtubeVideoUrls: ['https://invalid-url.com'],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'Invalid YouTube video URL',
      );
    });

    it('should pass validation for valid input', () => {
      expect(() =>
        service['validateInput'](MOCK_CREATE_BATTLE_INPUT),
      ).not.toThrow();
    });

    it('should pass validation for valid promo input', () => {
      expect(() =>
        service['validateInput'](MOCK_CREATE_BATTLE_PROMO_INPUT),
      ).not.toThrow();
    });
  });

  describe('create', () => {
    it('should throw ValidationError when no YouTube URLs provided', async () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        youtubeVideoUrls: [],
      };

      await expect(service.create(input, MOCK_IDS.USER_ID)).rejects.toThrow(
        ValidationError,
      );
      await expect(service.create(input, MOCK_IDS.USER_ID)).rejects.toThrow(
        'YouTube video URLs are required',
      );
    });

    it('should throw ValidationError when battle name already exists', async () => {
      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        session: jest.fn().mockResolvedValue(MOCK_BATTLE),
      });

      const session = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(session);

      await expect(
        service.create(MOCK_CREATE_BATTLE_INPUT, MOCK_IDS.USER_ID),
      ).rejects.toThrow(ValidationError);
      await expect(
        service.create(MOCK_CREATE_BATTLE_INPUT, MOCK_IDS.USER_ID),
      ).rejects.toThrow('is already existing');
    });

    it('should create a battle successfully', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        session: jest.fn().mockResolvedValue(null),
      });

      const mockBattleInstance = {
        ...MOCK_BATTLE,
        save: jest.fn().mockResolvedValue(MOCK_BATTLE),
      };

      // Mock the constructor properly
      const OriginalBattleModel = MOCK_BATTLE_MODEL.constructor;
      MOCK_BATTLE_MODEL.constructor = jest
        .fn()
        .mockImplementation(() => mockBattleInstance);

      // Set the service's battleModel to return the mock instance
      (service as any).battleModel = function () {
        return mockBattleInstance;
      };

      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'uploaded-image-url',
        imageBlurHash: 'blur-hash',
      });

      mockBattleRecordService.create.mockResolvedValue(true);

      const result = await service.create(
        MOCK_CREATE_BATTLE_INPUT,
        MOCK_IDS.USER_ID,
      );

      expect(result).toEqual(MOCK_BATTLE);
      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalled();
      expect(mockBattleRecordService.create).toHaveBeenCalled();
      expect(mockSession.commitTransaction).toHaveBeenCalled();

      // Restore original
      MOCK_BATTLE_MODEL.constructor = OriginalBattleModel;
    });

    it('should handle S3 upload failure and rollback transaction', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        session: jest.fn().mockResolvedValue(null),
      });

      MOCK_S3_SERVICE.uploadFileFromUrl.mockRejectedValue(
        new Error('S3 upload failed'),
      );

      await expect(
        service.create(MOCK_CREATE_BATTLE_INPUT, MOCK_IDS.USER_ID),
      ).rejects.toThrow('S3 upload failed');

      expect(mockSession.abortTransaction).toHaveBeenCalled();
      expect(mockSession.endSession).toHaveBeenCalled();
    });
  });

  describe('getById', () => {
    it('should return a battle by id', async () => {
      MOCK_BATTLE_MODEL.findById.mockResolvedValue(MOCK_BATTLE);

      const result = await service.getById(MOCK_IDS.BATTLE_ID);

      expect(MOCK_BATTLE_MODEL.findById).toHaveBeenCalledWith(
        MOCK_IDS.BATTLE_ID,
      );
      expect(result).toEqual(MOCK_BATTLE);
    });

    it('should return null when battle not found', async () => {
      MOCK_BATTLE_MODEL.findById.mockResolvedValue(null);

      const result = await service.getById(MOCK_IDS.BATTLE_ID_2);

      expect(MOCK_BATTLE_MODEL.findById).toHaveBeenCalledWith(
        MOCK_IDS.BATTLE_ID_2,
      );
      expect(result).toBeNull();
    });

    it('should return battle with select fields', async () => {
      const selectFields = ['name', 'type'];
      MOCK_BATTLE_MODEL.findById.mockReturnValue({
        select: jest.fn().mockResolvedValue(MOCK_BATTLE),
      });

      const result = await service.getById(MOCK_IDS.BATTLE_ID, selectFields);

      expect(MOCK_BATTLE_MODEL.findById).toHaveBeenCalledWith(
        MOCK_IDS.BATTLE_ID,
      );
      expect(result).toEqual(MOCK_BATTLE);
    });
  });

  describe('delete', () => {
    it('should delete a battle successfully as superadmin', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      MOCK_BATTLE_MODEL.findById.mockReturnValue({
        select: jest.fn().mockReturnValue({
          session: jest.fn().mockResolvedValue(MOCK_BATTLE),
        }),
      });

      MOCK_BATTLE_MODEL.deleteOne = jest.fn().mockReturnValue({
        session: jest.fn().mockResolvedValue({ deletedCount: 1 }),
      });

      mockBattleRecordService.deleteByBattleId = jest
        .fn()
        .mockResolvedValue(true);
      MOCK_S3_SERVICE.deleteFile.mockResolvedValue(true);

      const result = await service.delete(MOCK_IDS.BATTLE_ID, 'superadmin');

      expect(result).toBe(true);
      expect(mockSession.commitTransaction).toHaveBeenCalled();
    });

    it('should throw ForbiddenError for non-superadmin users', async () => {
      await expect(service.delete(MOCK_IDS.BATTLE_ID, 'admin')).rejects.toThrow(
        'You do not have permission to delete this battle',
      );
    });

    it('should throw ValidationError when battle not found', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      MOCK_BATTLE_MODEL.findById.mockReturnValue({
        select: jest.fn().mockReturnValue({
          session: jest.fn().mockResolvedValue(null),
        }),
      });

      await expect(
        service.delete(MOCK_IDS.BATTLE_ID_2, 'superadmin'),
      ).rejects.toThrow('Battle not found');

      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });
  });

  describe('list', () => {
    it('should return paginated battle list', async () => {
      const mockPaginatedResult = {
        edges: [{ node: MOCK_BATTLE, cursor: 'cursor1' }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: 'cursor1',
          endCursor: 'cursor1',
        },
        totalCount: 1,
      };

      jest
        .spyOn(service as any, 'paginateWithFilters')
        .mockResolvedValue(mockPaginatedResult);

      const result = await service.list(MOCK_BATTLE_FILTER_INPUT);

      expect(result).toEqual(mockPaginatedResult);
    });

    it('should return empty list when no battles found', async () => {
      const mockEmptyResult = {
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
        .spyOn(service as any, 'paginateWithFilters')
        .mockResolvedValue(mockEmptyResult);

      const result = await service.list(MOCK_BATTLE_FILTER_INPUT);

      expect(result).toEqual(mockEmptyResult);
    });
  });

  describe('update', () => {
    it('should update a battle successfully', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      MOCK_BATTLE_MODEL.findById.mockReturnValue({
        session: jest.fn().mockResolvedValue(MOCK_BATTLE),
      });

      MOCK_BATTLE_MODEL.findByIdAndUpdate.mockReturnValue({
        session: jest
          .fn()
          .mockResolvedValue({ ...MOCK_BATTLE, ...MOCK_UPDATE_BATTLE_INPUT }),
      });

      const result = await service.update(
        MOCK_UPDATE_BATTLE_INPUT,
        MOCK_IDS.BATTLE_ID,
        MOCK_IDS.USER_ID,
      );

      expect(result).toEqual({ ...MOCK_BATTLE, ...MOCK_UPDATE_BATTLE_INPUT });
      expect(mockSession.commitTransaction).toHaveBeenCalled();
    });

    it('should throw ValidationError when battle not found for update', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      MOCK_BATTLE_MODEL.findById.mockReturnValue({
        session: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.update(
          MOCK_UPDATE_BATTLE_INPUT,
          MOCK_IDS.BATTLE_ID_2,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });
  });

  describe('updateStatus', () => {
    it('should update battle status successfully', async () => {
      MOCK_BATTLE_MODEL.findByIdAndUpdate.mockResolvedValue({
        ...MOCK_BATTLE,
        status: VerseStatus.IN_PROGRESS,
      });

      const result = await service.updateStatus(
        MOCK_IDS.BATTLE_ID,
        VerseStatus.IN_PROGRESS,
        MOCK_IDS.USER_ID,
      );

      expect(MOCK_BATTLE_MODEL.findByIdAndUpdate).toHaveBeenCalledWith(
        MOCK_IDS.BATTLE_ID,
        { status: VerseStatus.IN_PROGRESS, updatedBy: MOCK_IDS.USER_ID },
        { new: true },
      );
      expect(result).toBe(true);
    });

    it('should throw error when battle not found for status update', async () => {
      MOCK_BATTLE_MODEL.findById.mockResolvedValue(null);

      await expect(
        service.updateStatus(
          MOCK_IDS.BATTLE_ID_2,
          VerseStatus.PUBLISHED,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Document not found');
    });
  });

  describe('updateVerse', () => {
    it('should update battle verse successfully', async () => {
      MOCK_BATTLE_MODEL.findById.mockResolvedValue({
        ...MOCK_BATTLE,
        verse: 'Old verse',
      });

      MOCK_BATTLE_MODEL.findByIdAndUpdate.mockResolvedValue({
        ...MOCK_BATTLE,
        verse: 'Updated verse',
      });

      const result = await service.updateVerse(
        MOCK_IDS.BATTLE_ID,
        'Updated verse',
        MOCK_IDS.USER_ID,
      );

      expect(MOCK_BATTLE_MODEL.findByIdAndUpdate).toHaveBeenCalledWith(
        MOCK_IDS.BATTLE_ID,
        {
          verse: 'Updated verse',
          updatedBy: MOCK_IDS.USER_ID,
          status: VerseStatus.IN_PROGRESS,
        },
        { new: true },
      );
      expect(result).toBe(true);
    });

    it('should throw error when battle not found for verse update', async () => {
      MOCK_BATTLE_MODEL.findById.mockResolvedValue(null);

      await expect(
        service.updateVerse(
          MOCK_IDS.BATTLE_ID_2,
          'Failed verse',
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Document not found');
    });
  });

  describe('countDocuments', () => {
    it('should return total count of battles', async () => {
      MOCK_BATTLE_MODEL.countDocuments.mockResolvedValue(10);

      const result = await service.countDocuments();

      expect(MOCK_BATTLE_MODEL.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });

    it('should return count of battles with images', async () => {
      MOCK_BATTLE_MODEL.countDocuments.mockResolvedValue(5);

      const result = await service.countDocuments(true);

      expect(MOCK_BATTLE_MODEL.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(5);
    });
  });

  describe('getBattlesByEmcee', () => {
    it('should return battles for specific emcee', async () => {
      MOCK_BATTLE_MODEL.find.mockResolvedValue([MOCK_BATTLE, MOCK_BATTLE_2]);

      const result = await service.getBattlesByEmcee(MOCK_IDS.EMCEE_ID);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        emcees: MOCK_IDS.EMCEE_ID,
      });
      expect(result).toEqual([MOCK_BATTLE, MOCK_BATTLE_2]);
    });

    it('should return empty array when no battles found for emcee', async () => {
      MOCK_BATTLE_MODEL.find.mockResolvedValue([]);

      const result = await service.getBattlesByEmcee(MOCK_IDS.EMCEE_ID_2);

      expect(result).toEqual([]);
    });
  });

  describe('getBattlesByEvent', () => {
    it('should return battles for specific event', async () => {
      MOCK_BATTLE_MODEL.find.mockResolvedValue([MOCK_BATTLE, MOCK_BATTLE_2]);

      const result = await service.getBattlesByEvent(MOCK_IDS.EVENT_ID);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        event: MOCK_IDS.EVENT_ID,
      });
      expect(result).toEqual([MOCK_BATTLE, MOCK_BATTLE_2]);
    });

    it('should return empty array when no battles found for event', async () => {
      MOCK_BATTLE_MODEL.find.mockResolvedValue([]);

      const result = await service.getBattlesByEvent(MOCK_IDS.EVENT_ID_2);

      expect(result).toEqual([]);
    });
  });

  describe('getBattleBySlug', () => {
    it('should return battle by slug', async () => {
      MOCK_BATTLE_MODEL.findOne.mockResolvedValue(MOCK_BATTLE);

      const result = await service.getBattleBySlug('epic-battle');

      expect(MOCK_BATTLE_MODEL.findOne).toHaveBeenCalledWith({
        slug: 'epic-battle',
      });
      expect(result).toEqual(MOCK_BATTLE);
    });

    it('should return null when battle not found by slug', async () => {
      MOCK_BATTLE_MODEL.findOne.mockResolvedValue(null);

      const result = await service.getBattleBySlug('non-existent-battle');

      expect(result).toBeNull();
    });
  });

  describe('emceeHasBattle', () => {
    it('should return true when emcee has battles', async () => {
      MOCK_BATTLE_MODEL.findOne.mockResolvedValue(MOCK_BATTLE);

      const result = await service.emceeHasBattle(MOCK_IDS.EMCEE_ID as any);

      expect(MOCK_BATTLE_MODEL.findOne).toHaveBeenCalledWith({
        emcees: { $in: [MOCK_IDS.EMCEE_ID] },
      });
      expect(result).toBe(true);
    });

    it('should return false when emcee has no battles', async () => {
      MOCK_BATTLE_MODEL.findOne.mockResolvedValue(null);

      const result = await service.emceeHasBattle(MOCK_IDS.EMCEE_ID_2 as any);

      expect(result).toBe(false);
    });
  });

  describe('eventHasBattle', () => {
    it('should return true when event has battles', async () => {
      MOCK_BATTLE_MODEL.findOne.mockResolvedValue(MOCK_BATTLE);

      const result = await service.eventHasBattle(MOCK_IDS.EVENT_ID);

      expect(MOCK_BATTLE_MODEL.findOne).toHaveBeenCalledWith({
        event: MOCK_IDS.EVENT_ID,
      });
      expect(result).toBe(true);
    });

    it('should return false when event has no battles', async () => {
      MOCK_BATTLE_MODEL.findOne.mockResolvedValue(null);

      const result = await service.eventHasBattle(MOCK_IDS.EVENT_ID_2);

      expect(result).toBe(false);
    });
  });
});
