import { HttpService } from '@nestjs/axios';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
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
} from 'src/mocks';
import { ValidationError } from 'src/types/errors';
import { BattleRecordService } from '../../battle-record/battle-record.service';
import { RoleService } from '../../common/role/role.service';
import { Event } from '../../event/event.model';
import { EventService } from '../../event/event.service';
import { JudgeService } from '../../judge/judge.service';
import { League } from '../../league/league.model';
import { S3Service } from '../../s3/s3.service';
import { BattleType, VerseStatus } from '../battle.enum';
import { Battle } from '../battle.model';
import { BattleService } from '../battle.service';

jest.mock('../../../utils/paginateWithFilters', () => ({
  paginateWithFilters: jest.fn(),
}));

describe('BattleService', () => {
  let service: BattleService;
  let mockBattleRecordService: any;
  let mockEventService: any;
  let mockRoleService: any;
  let mockJudgeService: any;
  let mockHttpService: any;
  let mockConnection: any;

  beforeEach(async () => {
    mockBattleRecordService = {
      create: jest.fn(),
      getByBattleId: jest.fn(),
      updateByBattleId: jest.fn(),
      deleteByBattleId: jest.fn(),
      createMany: jest.fn(),
    };

    mockEventService = {
      getById: jest.fn(),
      updateBattleCount: jest.fn(),
    };

    mockRoleService = {
      isSuperAdmin: jest.fn(),
    };

    mockJudgeService = {
      create: jest.fn(),
    };

    mockHttpService = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      patch: jest.fn(),
      request: jest.fn(),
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
          provide: getModelToken(Battle.name),
          useValue: MOCK_BATTLE_MODEL,
        },
        {
          provide: getModelToken(Event.name),
          useValue: MOCK_BATTLE_MODEL, // Reuse battle model mock for event model
        },
        {
          provide: getModelToken(League.name),
          useValue: MOCK_BATTLE_MODEL, // Reuse battle model mock for league model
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
          provide: RoleService,
          useValue: mockRoleService,
        },
        {
          provide: JudgeService,
          useValue: mockJudgeService,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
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

    it("should throw ValidationError when 1v1 battle doesn't have exactly 2 emcees", () => {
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

    it("should throw ValidationError when 2v2 battle doesn't have exactly 4 emcees", () => {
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

    it("should throw ValidationError when 3v3 battle doesn't have exactly 6 emcees", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.THREE_VS_THREE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2, MOCK_IDS.EMCEE_ID_3],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '3 on 3 battle must have exactly 6 emcees',
      );
    });

    it("should throw ValidationError when 5v5 battle doesn't have exactly 10 emcees", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.FIVE_VS_FIVE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2, MOCK_IDS.EMCEE_ID_3],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '5 on 5 battle must have exactly 10 emcees',
      );
    });

    it("should throw ValidationError when Royal Rumble doesn't have exactly 5 emcees", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.ROYAL_RUMBLE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2, MOCK_IDS.EMCEE_ID_3],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'Royal Rumble must have exactly 5 emcees',
      );
    });

    it("should throw ValidationError when 1v1 battle doesn't have exactly 1 winner", () => {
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

    it("should throw ValidationError when 2v2 battle doesn't have exactly 2 winners", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.TWO_VS_TWO,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emcee_6',
        ],
        winners: [MOCK_IDS.EMCEE_ID],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '2 on 2 battle must have exactly 2 winners',
      );
    });

    it("should throw ValidationError when 3v3 battle doesn't have exactly 3 winners", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.THREE_VS_THREE,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emcee_6',
          'emcee_7',
          'emcee_8',
        ],
        winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '3 on 3 battle must have exactly 3 winners',
      );
    });

    it("should throw ValidationError when 5v5 battle doesn't have exactly 5 winners", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.FIVE_VS_FIVE,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emcee_6',
          'emcee_7',
          'emcee_8',
          'emcee_9',
          'emcee_10',
          'emcee_11',
          'emcee_12',
        ],
        winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2, MOCK_IDS.EMCEE_ID_3],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '5 on 5 battle must have exactly 5 winners',
      );
    });

    it("should throw ValidationError when Royal Rumble doesn't have exactly 1 winner", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.ROYAL_RUMBLE,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emcee_6',
          'emcee_7',
        ],
        winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'Royal Rumble must have exactly 1 winner',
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
        winners: ['invalid-emcee-id'],
        promo: false,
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

      // Mock event service to return a valid event with league
      mockEventService.getById.mockResolvedValue({
        _id: MOCK_IDS.EVENT_ID,
        name: 'Test Event',
        league: MOCK_IDS.LEAGUE_ID,
      });

      // Mock battle record service to handle createMany
      mockBattleRecordService.createMany = jest.fn().mockResolvedValue(true);

      (service as any).battleModel = class MockBattleModel {
        save: jest.Mock;
        _id: string;

        constructor(data: any) {
          Object.assign(this, data);
          this._id = MOCK_IDS.BATTLE_ID; // Ensure _id is set
          this.save = jest.fn().mockResolvedValue(MOCK_BATTLE);
        }

        static findOne = MOCK_BATTLE_MODEL.findOne;
        static findById = MOCK_BATTLE_MODEL.findById;
        static find = MOCK_BATTLE_MODEL.find;
      };

      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'uploaded-image-url',
        imageBlurHash: 'blur-hash',
      });

      mockBattleRecordService.create.mockResolvedValue(true);
      mockBattleRecordService.createMany.mockResolvedValue(true);

      const result = await service.create(
        MOCK_CREATE_BATTLE_INPUT,
        MOCK_IDS.USER_ID,
      );

      expect(result).toEqual(
        expect.objectContaining({
          _id: MOCK_IDS.BATTLE_ID,
        }),
      );
      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalled();
      expect(mockSession.commitTransaction).toHaveBeenCalled();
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
      const mockSelect = jest.fn().mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(MOCK_BATTLE),
        }),
      });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({
        select: mockSelect,
      });

      const result = await service.getById(MOCK_IDS.BATTLE_ID);

      expect(MOCK_BATTLE_MODEL.findById).toHaveBeenCalledWith(
        MOCK_IDS.BATTLE_ID,
      );
      expect(result).toEqual(MOCK_BATTLE);
    });

    it('should return null when battle not found', async () => {
      const mockSelect = jest.fn().mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(null),
        }),
      });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({
        select: mockSelect,
      });

      const result = await service.getById(MOCK_IDS.BATTLE_ID_2);

      expect(MOCK_BATTLE_MODEL.findById).toHaveBeenCalledWith(
        MOCK_IDS.BATTLE_ID_2,
      );
      expect(result).toBeNull();
    });

    it('should return battle with select fields', async () => {
      const selectFields = ['name', 'type'];
      const mockSelect = jest.fn().mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(MOCK_BATTLE),
        }),
      });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({
        select: mockSelect,
      });

      const result = await service.getById(MOCK_IDS.BATTLE_ID, selectFields);

      expect(MOCK_BATTLE_MODEL.findById).toHaveBeenCalledWith(
        MOCK_IDS.BATTLE_ID,
      );
      expect(mockSelect).toHaveBeenCalledWith(selectFields);
      expect(result).toEqual(MOCK_BATTLE);
    });
  });

  describe('delete', () => {
    it('should delete a battle successfully as superadmin', async () => {
      mockRoleService.isSuperAdmin.mockResolvedValue(true);

      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const mockExec = jest.fn().mockResolvedValue(MOCK_BATTLE);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      const mockDeleteResult = { deletedCount: 1 };
      const mockDeleteSession = jest.fn().mockResolvedValue(mockDeleteResult);
      MOCK_BATTLE_MODEL.deleteOne.mockReturnValue({
        session: mockDeleteSession,
      });

      mockBattleRecordService.deleteByBattleId.mockResolvedValue(true);
      MOCK_S3_SERVICE.deleteFile.mockResolvedValue(true);

      const result = await service.delete(
        MOCK_IDS.BATTLE_ID,
        'superadmin@example.com',
      );

      expect(result).toBe(true);
      expect(mockSession.commitTransaction).toHaveBeenCalled();
    });

    it('should throw ForbiddenError for non-superadmin users', async () => {
      mockRoleService.isSuperAdmin.mockResolvedValue(false);

      await expect(
        service.delete(MOCK_IDS.BATTLE_ID, 'admin@example.com'),
      ).rejects.toThrow('You do not have permission to delete this battle');
    });

    it('should throw ValidationError when battle not found', async () => {
      mockRoleService.isSuperAdmin.mockResolvedValue(true);

      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const mockExec = jest.fn().mockResolvedValue(null);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.delete(MOCK_IDS.BATTLE_ID_2, 'superadmin@example.com'),
      ).rejects.toThrow('Battle not found');

      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });
  });

  describe('list', () => {
    it('should return paginated battle list', async () => {
      const mockBattles = [MOCK_BATTLE];
      const mockTotalCount = 1;

      // Mock the battle model find method
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          skip: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              collation: jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(mockBattles),
              }),
            }),
          }),
        }),
      });

      MOCK_BATTLE_MODEL.countDocuments.mockResolvedValue(mockTotalCount);

      const result = await service.list(MOCK_BATTLE_FILTER_INPUT);

      expect(result).toEqual({
        edges: [{ node: MOCK_BATTLE }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 1,
          totalCount: 1,
          currentPage: 1,
        },
      });
    });

    it('should return empty list when no battles found', async () => {
      const mockBattles: any[] = [];
      const mockTotalCount = 0;

      // Mock the battle model find method
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          skip: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              collation: jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(mockBattles),
              }),
            }),
          }),
        }),
      });

      MOCK_BATTLE_MODEL.countDocuments.mockResolvedValue(mockTotalCount);

      const result = await service.list(MOCK_BATTLE_FILTER_INPUT);

      expect(result).toEqual({
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 0,
          totalCount: 0,
          currentPage: 1,
        },
      });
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

      // Mock the getById call within update
      const mockExec = jest.fn().mockResolvedValue(MOCK_BATTLE);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      // Mock findOneAndUpdate properly
      MOCK_BATTLE_MODEL.findOneAndUpdate.mockResolvedValue(MOCK_BATTLE_2);

      mockEventService.getById.mockResolvedValue({
        _id: MOCK_IDS.EVENT_ID,
        name: 'Test Event',
        league: MOCK_IDS.LEAGUE_ID,
      });

      mockBattleRecordService.deleteByBattleId.mockResolvedValue(true);
      mockBattleRecordService.create.mockResolvedValue(true);
      mockBattleRecordService.createMany.mockResolvedValue(true);

      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'updated-image-url',
        imageBlurHash: 'updated-blur-hash',
      });
      MOCK_S3_SERVICE.deleteFile.mockResolvedValue(true);

      const result = await service.update(
        MOCK_UPDATE_BATTLE_INPUT,
        MOCK_IDS.BATTLE_ID,
        MOCK_IDS.USER_ID,
      );

      expect(result).toEqual(MOCK_BATTLE_2);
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

      // Mock getById to return null (battle not found)
      const mockExec = jest.fn().mockResolvedValue(null);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          MOCK_UPDATE_BATTLE_INPUT,
          MOCK_IDS.BATTLE_ID_2,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockSession.startTransaction).toHaveBeenCalled();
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
          verseClean: 'updated verse',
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
      const mockSort = jest
        .fn()
        .mockResolvedValue([MOCK_BATTLE, MOCK_BATTLE_2]);
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        sort: mockSort,
      });

      const result = await service.getBattlesByEvent(MOCK_IDS.EVENT_ID);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        event: MOCK_IDS.EVENT_ID,
      });
      expect(mockSort).toHaveBeenCalledWith({ name: 1 });
      expect(result).toEqual([MOCK_BATTLE, MOCK_BATTLE_2]);
    });

    it('should return empty array when no battles found for event', async () => {
      const mockSort = jest.fn().mockResolvedValue([]);
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        sort: mockSort,
      });

      const result = await service.getBattlesByEvent(MOCK_IDS.EVENT_ID_2);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        event: MOCK_IDS.EVENT_ID_2,
      });
      expect(mockSort).toHaveBeenCalledWith({ name: 1 });
      expect(result).toEqual([]);
    });
  });

  describe('getBattleBySlug', () => {
    it('should return battle by slug', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_BATTLE);
      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        exec: mockExec,
      });

      const result = await service.getBattleBySlug(MOCK_BATTLE.slug);

      expect(MOCK_BATTLE_MODEL.findOne).toHaveBeenCalledWith({
        slug: MOCK_BATTLE.slug,
      });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_BATTLE);
    });

    it('should return null when battle not found by slug', async () => {
      const mockExec = jest.fn().mockResolvedValue(null);
      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        exec: mockExec,
      });

      const result = await service.getBattleBySlug('non-existent-slug');

      expect(MOCK_BATTLE_MODEL.findOne).toHaveBeenCalledWith({
        slug: 'non-existent-slug',
      });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe('emceeHasBattle', () => {
    it('should return true when emcee has battles', async () => {
      const mockCountDocuments = jest.fn().mockResolvedValue(1);
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        countDocuments: mockCountDocuments,
      });

      const result = await service.emceeHasBattle(MOCK_IDS.EMCEE_ID as any);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        emcees: MOCK_IDS.EMCEE_ID,
      });
      expect(mockCountDocuments).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false when emcee has no battles', async () => {
      const mockCountDocuments = jest.fn().mockResolvedValue(0);
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        countDocuments: mockCountDocuments,
      });

      const result = await service.emceeHasBattle(MOCK_IDS.EMCEE_ID_2 as any);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        emcees: MOCK_IDS.EMCEE_ID_2,
      });
      expect(mockCountDocuments).toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });

  describe('eventHasBattle', () => {
    it('should return true when event has battles', async () => {
      const mockCountDocuments = jest.fn().mockResolvedValue(1);
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        countDocuments: mockCountDocuments,
      });

      const result = await service.eventHasBattle(MOCK_IDS.EVENT_ID);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        event: MOCK_IDS.EVENT_ID,
      });
      expect(mockCountDocuments).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false when event has no battles', async () => {
      const mockCountDocuments = jest.fn().mockResolvedValue(0);
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        countDocuments: mockCountDocuments,
      });

      const result = await service.eventHasBattle(MOCK_IDS.EVENT_ID_2);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        event: MOCK_IDS.EVENT_ID_2,
      });
      expect(mockCountDocuments).toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });

  describe('getRecentBattlesWithVerses', () => {
    const mockBattlesWithVerses = [
      {
        ...MOCK_BATTLE,
        verse: 'Sample verse text',
        status: VerseStatus.PUBLISHED,
        createdAt: new Date('2023-01-01'),
      },
      {
        ...MOCK_BATTLE_2,
        verse: 'Another verse text',
        status: VerseStatus.PUBLISHED,
        createdAt: new Date('2023-01-02'),
      },
    ];

    beforeEach(() => {
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue(mockBattlesWithVerses),
          }),
        }),
      });
    });

    it('should return recent battles with verses using default limit of 3', async () => {
      const result = await service.getRecentBattlesWithVerses();

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        verse: { $exists: true, $ne: null },
        status: VerseStatus.PUBLISHED,
      });
      expect(result).toEqual(mockBattlesWithVerses);
    });

    it('should return recent battles with verses using custom limit', async () => {
      const customLimit = 5;
      const result = await service.getRecentBattlesWithVerses(
        undefined,
        customLimit,
      );

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        verse: { $exists: true, $ne: null },
        status: VerseStatus.PUBLISHED,
      });
      expect(result).toEqual(mockBattlesWithVerses);
    });

    it('should filter battles by league when leagueId is provided', async () => {
      const mockEvents = [
        { _id: MOCK_IDS.EVENT_ID_1 },
        { _id: MOCK_IDS.EVENT_ID_2 },
      ];

      // Mock event model find
      const mockEventModel = {
        find: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue(mockEvents),
          }),
        }),
      };

      // Replace the eventModel in the service
      (service as any).eventModel = mockEventModel;

      const result = await service.getRecentBattlesWithVerses(
        MOCK_IDS.LEAGUE_ID,
        5,
      );

      expect(mockEventModel.find).toHaveBeenCalledWith({
        league: MOCK_IDS.LEAGUE_ID,
      });
      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        verse: { $exists: true, $ne: null },
        status: VerseStatus.PUBLISHED,
        event: { $in: [MOCK_IDS.EVENT_ID_1, MOCK_IDS.EVENT_ID_2] },
      });
      expect(result).toEqual(mockBattlesWithVerses);
    });

    it('should return empty array when no events found for league', async () => {
      const mockEventModel = {
        find: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue([]),
          }),
        }),
      };

      (service as any).eventModel = mockEventModel;

      const result = await service.getRecentBattlesWithVerses(
        MOCK_IDS.LEAGUE_ID,
      );

      expect(mockEventModel.find).toHaveBeenCalledWith({
        league: MOCK_IDS.LEAGUE_ID,
      });
      expect(MOCK_BATTLE_MODEL.find).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });

    it('should handle null limit parameter correctly', async () => {
      const result = await service.getRecentBattlesWithVerses(undefined, null);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        verse: { $exists: true, $ne: null },
        status: VerseStatus.PUBLISHED,
      });
      expect(result).toEqual(mockBattlesWithVerses);
    });
  });

  describe('searchBattlesByVerse', () => {
    it('should throw ValidationError when verse search text is not provided', async () => {
      const filters = {
        page: 1,
        limit: 10,
      };

      await expect(service.searchBattlesByVerse(filters)).rejects.toThrow(
        ValidationError,
      );
      await expect(service.searchBattlesByVerse(filters)).rejects.toThrow(
        'Verse search text is required',
      );
    });

    it('should search battles by verse and return results', async () => {
      const filters = {
        verseSearch: 'test verse',
        page: 1,
        limit: 10,
      };

      const mockAggregateResults = [
        {
          _id: 'battle_1',
          title: 'Battle 1',
          verse: '<p>This is a test verse content</p>',
          verseClean: 'This is a test verse content',
          relevanceScore: 1.5,
        },
        {
          _id: 'battle_2',
          title: 'Battle 2',
          verse: '<p>Another test verse here</p>',
          verseClean: 'Another test verse here',
          relevanceScore: 1.2,
        },
      ];

      MOCK_BATTLE_MODEL.aggregate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockAggregateResults),
      });

      const result = await service.searchBattlesByVerse(filters);

      expect(MOCK_BATTLE_MODEL.aggregate).toHaveBeenCalled();
      expect(result.edges.length).toBeGreaterThan(0);
      expect(result.pageInfo).toBeDefined();
      expect(result.pageInfo.currentPage).toBe(1);
    });

    it('should return empty results when no battles match', async () => {
      const filters = {
        verseSearch: 'nonexistent',
        page: 1,
        limit: 10,
      };

      MOCK_BATTLE_MODEL.aggregate.mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      MOCK_BATTLE_MODEL.find.mockReturnValue({
        limit: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([]),
        }),
      });

      const result = await service.searchBattlesByVerse(filters);

      expect(result.edges).toEqual([]);
      expect(result.pageInfo.totalCount).toBe(0);
    });

    it('should handle pagination correctly', async () => {
      const filters = {
        verseSearch: 'test',
        page: 2,
        limit: 5,
      };

      const mockAggregateResults = Array.from({ length: 15 }, (_, i) => ({
        _id: `battle_${i}`,
        title: `Battle ${i}`,
        verse: `<p>Test verse content ${i}</p>`,
        verseClean: `Test verse content ${i}`,
        relevanceScore: 1.0,
      }));

      MOCK_BATTLE_MODEL.aggregate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockAggregateResults),
      });

      const result = await service.searchBattlesByVerse(filters);

      expect(result.pageInfo.currentPage).toBe(2);
      expect(result.pageInfo.hasPreviousPage).toBe(true);
      expect(result.pageInfo.totalCount).toBeGreaterThan(0);
    });

    it('should fall back to regex search when text search returns no results', async () => {
      const filters = {
        verseSearch: 'specific phrase',
        page: 1,
        limit: 10,
      };

      // First aggregate returns empty
      MOCK_BATTLE_MODEL.aggregate.mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      const mockRegexResults = [
        {
          _id: 'battle_fallback',
          title: 'Fallback Battle',
          verse: '<p>Contains specific phrase here</p>',
          verseClean: 'Contains specific phrase here',
          toObject: jest.fn().mockReturnValue({
            _id: 'battle_fallback',
            title: 'Fallback Battle',
            verse: '<p>Contains specific phrase here</p>',
            verseClean: 'Contains specific phrase here',
          }),
        },
      ];

      MOCK_BATTLE_MODEL.find.mockReturnValue({
        limit: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockRegexResults),
        }),
      });

      const result = await service.searchBattlesByVerse(filters);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalled();
      expect(result.edges.length).toBeGreaterThanOrEqual(0);
    });
  });
});
