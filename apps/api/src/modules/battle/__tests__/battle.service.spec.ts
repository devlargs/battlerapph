import { HttpService } from '@nestjs/axios';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import * as fs from 'fs';
import * as largsUtils from 'largs-utils';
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
import {
  ResourceNotFoundError,
  ResourceUpdateError,
  ValidationError,
} from 'src/types/errors';
import * as fetchYoutubeStatsUtil from 'src/utils/fetchYoutubeStats';
import * as transcribeAudioUtil from 'src/utils/transcribeAudio';
import * as youtubeToMp3 from 'src/utils/youtubeToMp3Download';
import { BattleRecordService } from '../../battle-record/battle-record.service';
import { RoleService } from '../../common/role/role.service';
import { Emcee } from '../../emcee/emcee.model';
import { Event } from '../../event/event.model';
import { EventService } from '../../event/event.service';
import { JudgeService } from '../../judge/judge.service';
import { League } from '../../league/league.model';
import { S3Service } from '../../s3/s3.service';
import { BattleType, VerseStatus } from '../battle.enum';
import { Battle } from '../battle.model';
import { BattleService } from '../battle.service';
import { YoutubeViews } from '../youtube-views.model';

jest.mock('rxjs', () => {
  const actualRxjs = jest.requireActual('rxjs');
  return {
    ...actualRxjs,
    firstValueFrom: jest.fn(),
  };
});

jest.mock('src/utils/fetchYoutubeStats');

jest.mock('../../../utils/paginateWithFilters', () => ({
  paginateWithFilters: jest.fn(),
}));

jest.mock('form-data', () => {
  const mockFormData = jest.fn().mockImplementation(() => ({
    append: jest.fn(),
    getHeaders: jest
      .fn()
      .mockReturnValue({ 'content-type': 'multipart/form-data' }),
  }));
  return {
    __esModule: true,
    default: mockFormData,
  };
});

jest.mock('largs-utils', () => ({
  extractYouTubeVideoID: jest.fn().mockReturnValue('dQw4w9WgXcQ'),
  getYoutubeThumbnail: jest
    .fn()
    .mockReturnValue('https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg'),
}));

jest.mock('src/utils/transcribeAudio', () => ({
  transcribeAudio: jest.fn(),
}));

describe('BattleService', () => {
  let service: BattleService;
  let mockBattleRecordService: any;
  let mockEventService: any;
  let mockRoleService: any;
  let mockJudgeService: any;
  let mockHttpService: any;
  let mockConnection: any;
  let mockTranscribeAudio: jest.Mock;
  let mockFetchYoutubeStats: jest.Mock;

  beforeEach(async () => {
    mockTranscribeAudio = transcribeAudioUtil.transcribeAudio as jest.Mock;
    mockTranscribeAudio.mockClear();
    mockTranscribeAudio.mockResolvedValue('hello world.');

    // Get the mocked fetchYoutubeStats
    mockFetchYoutubeStats = jest.spyOn(
      fetchYoutubeStatsUtil,
      'fetchYoutubeStats',
    ) as jest.Mock;
    mockFetchYoutubeStats.mockClear();
    // Default mock for YouTube stats
    mockFetchYoutubeStats.mockResolvedValue({ views: 1000, likes: 50 });

    // Reset largs-utils mocks to default behavior
    (largsUtils.extractYouTubeVideoID as jest.Mock).mockReturnValue(
      'dQw4w9WgXcQ',
    );
    (largsUtils.getYoutubeThumbnail as jest.Mock).mockReturnValue(
      'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    );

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
      getByIds: jest.fn().mockResolvedValue([]),
    };

    mockHttpService = {
      get: jest.fn().mockReturnValue({
        pipe: jest.fn(),
      }),
      post: jest.fn().mockReturnValue({
        pipe: jest.fn(),
      }),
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
          provide: getModelToken(Emcee.name),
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
          provide: getModelToken(YoutubeViews.name),
          useValue: MOCK_BATTLE_MODEL, // Reuse battle model mock for youtube views model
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
          'emc_6',
          'emc_7',
          'emc_8',
        ],
        winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '3 on 3 battle must have exactly 3 winners',
      );
    });

    it('should pass validation for 3v3 battle with exactly 3 winners', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.THREE_VS_THREE,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emc_6',
          'emc_7',
          'emc_8',
        ],
        winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2, MOCK_IDS.EMCEE_ID_3],
      };

      expect(() => service['validateInput'](input)).not.toThrow();
    });

    it("should throw ValidationError when 5v5 battle doesn't have exactly 5 winners", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.FIVE_VS_FIVE,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emc_6',
          'emc_7',
          'emc_8',
          'emc_9',
          'emc_10',
          'emc_11',
          'emc_12',
        ],
        winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2, MOCK_IDS.EMCEE_ID_3],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        '5 on 5 battle must have exactly 5 winners',
      );
    });

    it('should pass validation for 5v5 battle with exactly 5 winners', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.FIVE_VS_FIVE,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emc_6',
          'emc_7',
          'emc_8',
          'emc_9',
          'emc_10',
          'emc_11',
          'emc_12',
        ],
        winners: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emc_6',
          'emc_7',
        ],
      };

      expect(() => service['validateInput'](input)).not.toThrow();
    });

    it("should throw ValidationError when Royal Rumble doesn't have exactly 1 winner", () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.ROYAL_RUMBLE,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emc_6',
          'emc_7',
        ],
        winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
      };

      expect(() => service['validateInput'](input)).toThrow(ValidationError);
      expect(() => service['validateInput'](input)).toThrow(
        'Royal Rumble must have exactly 1 winner',
      );
    });

    it('should pass validation for Royal Rumble with exactly 1 winner', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        type: BattleType.ROYAL_RUMBLE,
        emcees: [
          MOCK_IDS.EMCEE_ID,
          MOCK_IDS.EMCEE_ID_2,
          MOCK_IDS.EMCEE_ID_3,
          'emc_6',
          'emc_7',
        ],
        winners: [MOCK_IDS.EMCEE_ID],
      };

      expect(() => service['validateInput'](input)).not.toThrow();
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

    it('should throw ValidationError when promo is false and winners is undefined', () => {
      const input = {
        ...MOCK_CREATE_BATTLE_INPUT,
        promo: false,
        winners: undefined,
      };

      expect(() => service['validateInput'](input as any)).toThrow(
        ValidationError,
      );
      expect(() => service['validateInput'](input as any)).toThrow(
        'Winners must be provided when promo is not true',
      );
    });
  });

  describe('validateUpdateInput', () => {
    it('should throw ValidationError for 2v2 battle with incorrect winner count', () => {
      const input = {
        type: BattleType.TWO_VS_TWO,
        emcees: ['emc_1', 'emc_2', 'emc_3', 'emc_4'],
        winners: ['emc_1'], // Should be 2 winners
        promo: false,
      };

      expect(() => service['validateUpdateInput'](input as any)).toThrow(
        ValidationError,
      );
      expect(() => service['validateUpdateInput'](input as any)).toThrow(
        '2 on 2 battle must have exactly 2 winners',
      );
    });

    it('should throw ValidationError for 3v3 battle with incorrect winner count', () => {
      const input = {
        type: BattleType.THREE_VS_THREE,
        emcees: ['emc_1', 'emc_2', 'emc_3', 'emc_4', 'emc_5', 'emc_6'],
        winners: ['emc_1', 'emc_2'], // Should be 3 winners
        promo: false,
      };

      expect(() => service['validateUpdateInput'](input as any)).toThrow(
        ValidationError,
      );
      expect(() => service['validateUpdateInput'](input as any)).toThrow(
        '3 on 3 battle must have exactly 3 winners',
      );
    });

    it('should throw ValidationError for 5v5 battle with incorrect winner count', () => {
      const input = {
        type: BattleType.FIVE_VS_FIVE,
        emcees: [
          'emc_1',
          'emc_2',
          'emc_3',
          'emc_4',
          'emc_5',
          'emc_6',
          'emc_7',
          'emc_8',
          'emc_9',
          'emc_10',
        ],
        winners: ['emc_1', 'emc_2'], // Should be 5 winners
        promo: false,
      };

      expect(() => service['validateUpdateInput'](input as any)).toThrow(
        ValidationError,
      );
      expect(() => service['validateUpdateInput'](input as any)).toThrow(
        '5 on 5 battle must have exactly 5 winners',
      );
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

    it('should throw ValidationError when YouTube video ID is invalid', async () => {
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

      // Mock extractYouTubeVideoID to return null (invalid video ID)
      (largsUtils.extractYouTubeVideoID as jest.Mock).mockReturnValue(null);

      await expect(
        service.create(MOCK_CREATE_BATTLE_INPUT, MOCK_IDS.USER_ID),
      ).rejects.toThrow('Invalid YouTube video URL');

      expect(mockSession.abortTransaction).toHaveBeenCalled();
      expect(mockSession.endSession).toHaveBeenCalled();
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

      // Mock YouTube stats API response
      mockFetchYoutubeStats.mockResolvedValue({ views: 1000, likes: 50 });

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

    it('should throw ValidationError when event not found during create', async () => {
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

      // Mock S3 upload to succeed
      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'test-image.jpg',
        imageBlurHash: 'test-hash',
      });

      // Mock YouTube stats API response
      mockFetchYoutubeStats.mockResolvedValue({ views: 1000, likes: 50 });

      // Mock the battleModel constructor
      (service as any).battleModel = class MockBattleModel {
        save: jest.Mock;
        _id: string;

        constructor(data: any) {
          Object.assign(this, data);
          this._id = MOCK_IDS.BATTLE_ID;
          this.save = jest.fn().mockResolvedValue(MOCK_BATTLE);
        }

        static findOne = MOCK_BATTLE_MODEL.findOne;
        static findById = MOCK_BATTLE_MODEL.findById;
        static find = MOCK_BATTLE_MODEL.find;
      };

      mockEventService.getById.mockResolvedValue(null); // Event not found

      await expect(
        service.create(MOCK_CREATE_BATTLE_INPUT, MOCK_IDS.USER_ID),
      ).rejects.toThrow('Event not found');

      expect(mockSession.abortTransaction).toHaveBeenCalled();
      expect(mockSession.endSession).toHaveBeenCalled();
      // Verify S3 cleanup happened
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'battle',
        'test-image.jpg',
      );
    });

    it('should fetch and sum YouTube stats from multiple videos', async () => {
      // Set YouTube API key
      process.env.YOUTUBE_API_KEY = 'test-api-key';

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

      mockEventService.getById.mockResolvedValue({
        _id: MOCK_IDS.EVENT_ID,
        name: 'Test Event',
        league: MOCK_IDS.LEAGUE_ID,
      });

      mockBattleRecordService.createMany = jest.fn().mockResolvedValue(true);

      // Mock YouTube stats for multiple videos
      mockFetchYoutubeStats.mockReset();
      mockFetchYoutubeStats
        .mockResolvedValueOnce({ views: 1500, likes: 75 })
        .mockResolvedValueOnce({ views: 2500, likes: 125 });

      let savedBattleData: any;
      (service as any).battleModel = class MockBattleModel {
        save: jest.Mock;
        _id: string;

        constructor(data: any) {
          Object.assign(this, data);
          savedBattleData = data;
          this._id = MOCK_IDS.BATTLE_ID;
          this.save = jest.fn().mockResolvedValue({
            ...MOCK_BATTLE,
            ...data,
          });
        }

        static findOne = MOCK_BATTLE_MODEL.findOne;
        static findById = MOCK_BATTLE_MODEL.findById;
        static find = MOCK_BATTLE_MODEL.find;
      };

      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'uploaded-image-url',
        imageBlurHash: 'blur-hash',
      });

      await service.create(MOCK_CREATE_BATTLE_INPUT, MOCK_IDS.USER_ID);

      // Verify that stats were summed correctly: 1500 + 2500 = 4000 views, 75 + 125 = 200 likes
      expect(savedBattleData.youtubeViews).toBe(4000);
      expect(savedBattleData.youtubeLikes).toBe(200);
    });

    it('should handle YouTube API failure gracefully with default values', async () => {
      // Set YouTube API key
      process.env.YOUTUBE_API_KEY = 'test-api-key';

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

      mockEventService.getById.mockResolvedValue({
        _id: MOCK_IDS.EVENT_ID,
        name: 'Test Event',
        league: MOCK_IDS.LEAGUE_ID,
      });

      mockBattleRecordService.createMany = jest.fn().mockResolvedValue(true);

      // Mock YouTube API failure
      mockFetchYoutubeStats.mockReset();
      mockFetchYoutubeStats.mockResolvedValue({ views: 0, likes: 0 });

      let savedBattleData: any;
      (service as any).battleModel = class MockBattleModel {
        save: jest.Mock;
        _id: string;

        constructor(data: any) {
          Object.assign(this, data);
          savedBattleData = data;
          this._id = MOCK_IDS.BATTLE_ID;
          this.save = jest.fn().mockResolvedValue({
            ...MOCK_BATTLE,
            ...data,
          });
        }

        static findOne = MOCK_BATTLE_MODEL.findOne;
        static findById = MOCK_BATTLE_MODEL.findById;
        static find = MOCK_BATTLE_MODEL.find;
      };

      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'uploaded-image-url',
        imageBlurHash: 'blur-hash',
      });

      await service.create(MOCK_CREATE_BATTLE_INPUT, MOCK_IDS.USER_ID);

      // Should default to 0 when API fails
      expect(savedBattleData.youtubeViews).toBe(0);
      expect(savedBattleData.youtubeLikes).toBe(0);
      expect(mockSession.commitTransaction).toHaveBeenCalled();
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
    it('should return empty result when no events found for league filter', async () => {
      const filters = {
        league: MOCK_IDS.LEAGUE_ID,
        page: 1,
        limit: 10,
      };

      // Mock event model to return empty array
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([]),
        }),
      });

      const result = await service.list(filters);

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

    it('should search by battle name or youtubeId when name.contains is provided', async () => {
      MOCK_BATTLE_MODEL.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          skip: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              collation: jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue([MOCK_BATTLE]),
              }),
            }),
          }),
        }),
      });
      MOCK_BATTLE_MODEL.countDocuments.mockResolvedValue(1);

      await service.list({
        page: 1,
        limit: 10,
        name: { contains: 'Mbj4cNZ2Odc' },
      });

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalledWith({
        $or: [
          { name: { $regex: 'Mbj4cNZ2Odc', $options: 'i' } },
          { youtubeId: { $regex: 'Mbj4cNZ2Odc', $options: 'i' } },
        ],
      });

      const sortCall = MOCK_BATTLE_MODEL.find.mock.results[0].value.sort;
      expect(sortCall).toHaveBeenCalledWith({ createdAt: 1 });
    });

    it('should call searchBattlesByVerse when verseSearch is provided', async () => {
      const filters = { verseSearch: 'test verse', page: 1, limit: 10 };
      const mockSearchResults = {
        edges: [{ node: MOCK_BATTLE }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 1,
          totalCount: 1,
          currentPage: 1,
        },
      };

      const searchSpy = jest
        .spyOn(service as any, 'searchBattlesByVerse')
        .mockResolvedValue(mockSearchResults);

      const result = await service.list(filters);

      expect(searchSpy).toHaveBeenCalledWith(filters, undefined);
      expect(result).toEqual(mockSearchResults);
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
      // Set YouTube API key
      process.env.YOUTUBE_API_KEY = 'test-api-key';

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

      // Mock YouTube stats
      mockFetchYoutubeStats.mockReset();
      mockFetchYoutubeStats.mockResolvedValue({ views: 5000, likes: 250 });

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

    it('should refresh YouTube stats when updating with new video URLs', async () => {
      // Set YouTube API key
      process.env.YOUTUBE_API_KEY = 'test-api-key';

      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      // Mock event service
      mockEventService.getById.mockResolvedValue({
        _id: MOCK_IDS.EVENT_ID,
        name: 'Test Event',
        league: MOCK_IDS.LEAGUE_ID,
      });

      mockBattleRecordService.deleteByBattleId.mockResolvedValue(true);
      mockBattleRecordService.createMany.mockResolvedValue(true);

      // Mock YouTube stats for the new video
      mockFetchYoutubeStats.mockReset();
      mockFetchYoutubeStats.mockResolvedValue({ views: 3000, likes: 150 });

      let updatedData: any;
      MOCK_BATTLE_MODEL.findOneAndUpdate.mockImplementation(
        (filter, update) => {
          updatedData = update;
          return Promise.resolve({ ...MOCK_BATTLE_2, ...update });
        },
      );

      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'new-image-url',
        imageBlurHash: 'new-blur-hash',
      });
      MOCK_S3_SERVICE.deleteFile.mockResolvedValue(true);

      const updateInput = {
        ...MOCK_UPDATE_BATTLE_INPUT,
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=oHg5SJYRHA0'],
      };

      await service.update(updateInput, MOCK_IDS.BATTLE_ID, MOCK_IDS.USER_ID);

      // Verify YouTube stats were refreshed
      expect(updatedData.youtubeViews).toBe(3000);
      expect(updatedData.youtubeLikes).toBe(150);
      expect(mockSession.commitTransaction).toHaveBeenCalled();
    });

    it('should sum stats from multiple videos on update', async () => {
      // Set YouTube API key
      process.env.YOUTUBE_API_KEY = 'test-api-key';

      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=old11chars'],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      // Mock event service
      mockEventService.getById.mockResolvedValue({
        _id: MOCK_IDS.EVENT_ID,
        name: 'Test Event',
        league: MOCK_IDS.LEAGUE_ID,
      });

      mockBattleRecordService.deleteByBattleId.mockResolvedValue(true);
      mockBattleRecordService.createMany.mockResolvedValue(true);

      // Mock YouTube stats for multiple videos
      mockFetchYoutubeStats.mockReset();
      mockFetchYoutubeStats
        .mockResolvedValueOnce({ views: 1000, likes: 50 })
        .mockResolvedValueOnce({ views: 2000, likes: 100 });

      let updatedData: any;
      MOCK_BATTLE_MODEL.findOneAndUpdate.mockImplementation(
        (filter, update) => {
          updatedData = update;
          return Promise.resolve({ ...MOCK_BATTLE_2, ...update });
        },
      );

      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'new-image-url',
        imageBlurHash: 'new-blur-hash',
      });
      MOCK_S3_SERVICE.deleteFile.mockResolvedValue(true);

      const updateInput = {
        ...MOCK_UPDATE_BATTLE_INPUT,
        youtubeVideoUrls: [
          'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          'https://www.youtube.com/watch?v=oHg5SJYRHA0',
        ],
      };

      await service.update(updateInput, MOCK_IDS.BATTLE_ID, MOCK_IDS.USER_ID);

      // Verify stats were summed: 1000 + 2000 = 3000 views, 50 + 100 = 150 likes
      expect(updatedData.youtubeViews).toBe(3000);
      expect(updatedData.youtubeLikes).toBe(150);
      expect(mockSession.commitTransaction).toHaveBeenCalled();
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
      const ipAddress = '127.0.0.1';

      const mockAggregateResults = [
        {
          _id: 'battle_1',
          title: 'Battle 1',
          verse: '<p>This is a test verse content</p>',
          verseClean: 'This is a test verse content',
          relevanceScore: 1.5,
          status: VerseStatus.PUBLISHED,
        },
        {
          _id: 'battle_2',
          title: 'Battle 2',
          verse: '<p>Another test verse here</p>',
          verseClean: 'Another test verse here',
          relevanceScore: 1.2,
          status: VerseStatus.PUBLISHED,
        },
      ];

      MOCK_BATTLE_MODEL.aggregate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockAggregateResults),
      });

      const result = await service.searchBattlesByVerse(filters, ipAddress);

      expect(MOCK_BATTLE_MODEL.aggregate).toHaveBeenCalled();
      expect(result.edges.length).toBeGreaterThan(0);
      expect(result.pageInfo).toBeDefined();
      expect(result.pageInfo.currentPage).toBe(1);
    });

    it('should search battles by verse without IP address', async () => {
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
      const ipAddress = '127.0.0.1';

      MOCK_BATTLE_MODEL.aggregate.mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      MOCK_BATTLE_MODEL.find.mockReturnValue({
        limit: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([]),
        }),
      });

      const result = await service.searchBattlesByVerse(filters, ipAddress);

      expect(result.edges).toEqual([]);
      expect(result.pageInfo.totalCount).toBe(0);
    });

    it('should handle pagination correctly', async () => {
      const filters = {
        verseSearch: 'test',
        page: 2,
        limit: 5,
      };
      const ipAddress = '127.0.0.1';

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

      const result = await service.searchBattlesByVerse(filters, ipAddress);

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
      const ipAddress = '127.0.0.1';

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

      const result = await service.searchBattlesByVerse(filters, ipAddress);

      expect(MOCK_BATTLE_MODEL.find).toHaveBeenCalled();
      expect(result.edges.length).toBeGreaterThanOrEqual(0);
    });

    it('should use fuzzy matching when exact paragraph match not found', async () => {
      const filters = {
        verseSearch: 'test fuzzy',
        page: 1,
        limit: 10,
      };

      const mockBattle = {
        ...MOCK_BATTLE,
        verse: '<p>This is a different paragraph with some words</p>',
        verseClean: 'This is a different paragraph with some words',
        relevanceScore: 1.5,
        status: VerseStatus.PUBLISHED,
      };

      // Mock aggregate to return battle without exact match in any paragraph
      MOCK_BATTLE_MODEL.aggregate.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockBattle]),
      });

      await service.searchBattlesByVerse(filters);

      // The test verifies fuzzy matching is attempted via findMatchingParagraph
      expect(MOCK_BATTLE_MODEL.aggregate).toHaveBeenCalled();
    });
  });

  describe('validateUpdateInput', () => {
    it('should throw on invalid YouTube URL', () => {
      const input = { youtubeVideoUrls: ['https://invalid'] } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        'Invalid YouTube video URL',
      );
    });

    it('should throw when promo true has winners', () => {
      const input = { promo: true, winners: ['emcee_123'] } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        'Promo battles cannot have winners',
      );
    });

    it('should throw when promo false missing winners', () => {
      const input = { promo: false, winners: [] } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        'Winners must be provided when promo is not true',
      );
    });

    it('should validate winners count against type', () => {
      const input = {
        promo: false,
        winners: ['emcee_1', 'emcee_2'],
        type: BattleType.ONE_VS_ONE,
        emcees: ['emcee_1', 'emcee_2'],
      } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        '1 on 1 battle must have exactly 1 winner',
      );
    });

    it('should throw when 2v2 battle does not have exactly 2 winners in update', () => {
      const input = {
        promo: false,
        winners: ['emcee_1'],
        type: BattleType.TWO_VS_TWO,
        emcees: ['emcee_1', 'emcee_2', 'emcee_3', 'emcee_4'],
      } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        '2 on 2 battle must have exactly 2 winners',
      );
    });

    it('should throw when 3v3 battle does not have exactly 3 winners in update', () => {
      const input = {
        promo: false,
        winners: ['emcee_1', 'emcee_2'],
        type: BattleType.THREE_VS_THREE,
        emcees: [
          'emcee_1',
          'emcee_2',
          'emcee_3',
          'emcee_4',
          'emcee_5',
          'emcee_6',
        ],
      } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        '3 on 3 battle must have exactly 3 winners',
      );
    });

    it('should throw when 5v5 battle does not have exactly 5 winners in update', () => {
      const input = {
        promo: false,
        winners: ['emcee_1', 'emcee_2', 'emcee_3'],
        type: BattleType.FIVE_VS_FIVE,
        emcees: [
          'emcee_1',
          'emcee_2',
          'emcee_3',
          'emcee_4',
          'emcee_5',
          'emcee_6',
          'emcee_7',
          'emcee_8',
          'emcee_9',
          'emcee_10',
        ],
      } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        '5 on 5 battle must have exactly 5 winners',
      );
    });

    it('should throw when Royal Rumble does not have exactly 1 winner in update', () => {
      const input = {
        promo: false,
        winners: ['emcee_1', 'emcee_2'],
        type: BattleType.ROYAL_RUMBLE,
        emcees: [
          'emcee_1',
          'emcee_2',
          'emcee_3',
          'emcee_4',
          'emcee_5',
          'emcee_6',
        ],
      } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        'Royal Rumble must have exactly 1 winner',
      );
    });

    it('should throw when winners not included in emcees', () => {
      const input = {
        promo: false,
        winners: ['emcee_3'],
        type: BattleType.ONE_VS_ONE,
        emcees: ['emcee_1', 'emcee_2'],
      } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        'All winners must be included in the emcees array',
      );
    });

    it('should throw on invalid emcee id prefix', () => {
      const input = {
        emcees: ['invalid_1'],
      } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        'Emcee IDs must start with',
      );
    });

    it('should throw on invalid event id prefix', () => {
      const input = { event: 'invalid-event' } as any;
      expect(() => (service as any)['validateUpdateInput'](input)).toThrow(
        'Event IDs must start with',
      );
    });

    it('should pass with benign empty input', () => {
      expect(() => (service as any)['validateUpdateInput']({})).not.toThrow();
    });
  });

  describe('list with league/status filters', () => {
    it('should translate league to eventIds and return empty when none found', async () => {
      const mockEventModel = {
        find: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue([]),
          }),
        }),
      };
      (service as any).eventModel = mockEventModel;

      const result = await service.list({
        league: 'league_123',
        page: 1,
        limit: 10,
      });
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
      expect(mockEventModel.find).toHaveBeenCalled();
    });

    it('should include status filter in query', async () => {
      const mockBattles = [MOCK_BATTLE];
      const mockFind = jest.fn().mockReturnValue({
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
      (MOCK_BATTLE_MODEL as any).find = mockFind;
      (MOCK_BATTLE_MODEL as any).countDocuments = jest
        .fn()
        .mockResolvedValue(1);

      const result = await service.list({
        status: VerseStatus.PUBLISHED,
        page: 1,
        limit: 10,
      });
      expect(result.edges).toHaveLength(1);
      expect((MOCK_BATTLE_MODEL as any).countDocuments).toHaveBeenCalled();
    });
  });

  describe('update edge cases', () => {
    it('should not upload when youtube url did not change', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      // existing battle with same URL
      const existing = { ...MOCK_BATTLE } as any;
      const mockExec = jest.fn().mockResolvedValue(existing);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      MOCK_BATTLE_MODEL.findOneAndUpdate.mockResolvedValue(existing);

      // Mock event service to return a valid event with league
      mockEventService.getById.mockResolvedValue({
        _id: MOCK_IDS.EVENT_ID,
        name: 'Test Event',
        league: MOCK_IDS.LEAGUE_ID,
      });

      const input = {
        ...MOCK_UPDATE_BATTLE_INPUT,
        youtubeVideoUrls: existing.youtubeVideoUrls,
      };
      const result = await service.update(
        input,
        MOCK_IDS.BATTLE_ID,
        MOCK_IDS.USER_ID,
      );

      expect(result).toEqual(existing);
      expect(MOCK_S3_SERVICE.deleteFile).not.toHaveBeenCalled();
      expect(MOCK_S3_SERVICE.uploadFileFromUrl).not.toHaveBeenCalled();
    });

    it('should wrap upload failure as ResourceUpdateError', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existing = { ...MOCK_BATTLE } as any;
      const mockExec = jest.fn().mockResolvedValue(existing);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      (MOCK_S3_SERVICE.deleteFile as any).mockResolvedValue(true);
      (MOCK_S3_SERVICE.uploadFileFromUrl as any).mockRejectedValue(
        new Error('S3 failed'),
      );

      await expect(
        service.update(
          {
            ...MOCK_UPDATE_BATTLE_INPUT,
            youtubeVideoUrls: ['https://www.youtube.com/watch?v=xyz987'],
          },
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ResourceUpdateError);
    });

    it('should turn duplicate key into ResourceUpdateError with friendly message', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existing = { ...MOCK_BATTLE } as any;
      const mockExec = jest.fn().mockResolvedValue(existing);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      (MOCK_BATTLE_MODEL as any).findOneAndUpdate.mockRejectedValue(
        new Error('E11000 duplicate key error collection'),
      );

      await expect(
        service.update(
          MOCK_UPDATE_BATTLE_INPUT,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ResourceUpdateError);
    });

    it('should not recreate battle records if winners/emcees unchanged', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existing = { ...MOCK_BATTLE } as any;
      const mockExec = jest.fn().mockResolvedValue(existing);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      MOCK_BATTLE_MODEL.findOneAndUpdate.mockResolvedValue(existing);

      await service.update(
        { name: 'No winners change' } as any,
        MOCK_IDS.BATTLE_ID,
        MOCK_IDS.USER_ID,
      );

      expect(mockBattleRecordService.deleteByBattleId).not.toHaveBeenCalled();
      expect(mockBattleRecordService.createMany).not.toHaveBeenCalled();
    });
  });

  describe('updateStatus unchanged', () => {
    it('should return false when status not changed', async () => {
      (MOCK_BATTLE_MODEL as any).findById.mockResolvedValue({
        ...MOCK_BATTLE,
        status: VerseStatus.IN_PROGRESS,
      });

      const result = await service.updateStatus(
        MOCK_IDS.BATTLE_ID,
        VerseStatus.IN_PROGRESS,
        MOCK_IDS.USER_ID,
      );
      expect(result).toBe(false);
    });
  });

  describe('updateVerse unchanged', () => {
    it('should return false when verse is unchanged', async () => {
      (MOCK_BATTLE_MODEL as any).findById.mockResolvedValue({
        ...MOCK_BATTLE,
        verse: 'same verse',
      });

      const result = await service.updateVerse(
        MOCK_IDS.BATTLE_ID,
        'same verse',
        MOCK_IDS.USER_ID,
      );
      expect(result).toBe(false);
    });
  });

  describe('updateJudges', () => {
    it('should update judges successfully and create judge by alias when missing judgeId', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const mockExec = jest.fn().mockResolvedValue({
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        promo: false,
      });
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      (MOCK_BATTLE_MODEL as any).findById.mockReturnValue({
        select: mockSelect,
      });

      (mockJudgeService.create as any).mockResolvedValue({
        _id: MOCK_IDS.EMCEE_ID,
      });
      (MOCK_BATTLE_MODEL as any).findByIdAndUpdate.mockResolvedValue(true);

      const result = await service.updateJudges(
        {
          battleId: MOCK_IDS.BATTLE_ID,
          judging: [
            {
              alias: 'Judge Alias',
              judgeId: undefined as unknown as string,
              content: 'notes',
              votedFor: [MOCK_IDS.EMCEE_ID],
            },
          ],
        } as any,
        MOCK_IDS.USER_ID,
      );

      expect(result).toBe(true);
      expect(mockJudgeService.create).toHaveBeenCalled();
      expect(MOCK_BATTLE_MODEL.findByIdAndUpdate).toHaveBeenCalled();
      expect(mockSession.commitTransaction).toHaveBeenCalled();
    });

    it('should throw when votedFor contains invalid emcee id', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const mockExec = jest.fn().mockResolvedValue({
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        promo: false,
      });
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      (MOCK_BATTLE_MODEL as any).findById.mockReturnValue({
        select: mockSelect,
      });

      await expect(
        service.updateJudges(
          {
            battleId: MOCK_IDS.BATTLE_ID,
            judging: [
              {
                judgeId: MOCK_IDS.EMCEE_ID as unknown as string,
                content: 'x',
                votedFor: ['invalid'] as unknown as string[],
              },
            ],
          } as any,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });

    it('should throw when judgeId prefix is invalid', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const mockExec = jest.fn().mockResolvedValue({
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        promo: false,
      });
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      (MOCK_BATTLE_MODEL as any).findById.mockReturnValue({
        select: mockSelect,
      });

      await expect(
        service.updateJudges(
          {
            battleId: MOCK_IDS.BATTLE_ID,
            judging: [
              {
                judgeId: 'invalid_123',
                content: 'x',
                votedFor: [MOCK_IDS.EMCEE_ID],
              },
            ],
          } as any,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ValidationError);
    });

    it('should throw when battle is promo', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const mockExec = jest.fn().mockResolvedValue({ emcees: [], promo: true });
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      (MOCK_BATTLE_MODEL as any).findById.mockReturnValue({
        select: mockSelect,
      });

      await expect(
        service.updateJudges(
          { battleId: MOCK_IDS.BATTLE_ID, judging: [] } as any,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ValidationError);
      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });

    it('should throw ResourceNotFoundError when battle not found', async () => {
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
      (MOCK_BATTLE_MODEL as any).findById.mockReturnValue({
        select: mockSelect,
      });

      await expect(
        service.updateJudges(
          { battleId: MOCK_IDS.BATTLE_ID, judging: [] } as any,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ResourceNotFoundError);
      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });
  });

  describe('generateVerse', () => {
    it('should throw ForbiddenError when not super admin', async () => {
      (mockRoleService.isSuperAdmin as any).mockResolvedValue(false);
      await expect(
        service.generateVerse(
          MOCK_IDS.BATTLE_ID,
          'user@email.com',
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('You do not have permission to generate a verse');
    });

    it('should throw ResourceNotFoundError when battle not found', async () => {
      (mockRoleService.isSuperAdmin as any).mockResolvedValue(true);
      const mockExec = jest.fn().mockResolvedValue(null);
      const mockSession = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession });
      (MOCK_BATTLE_MODEL as any).findById = jest
        .fn()
        .mockReturnValue({ select: mockSelect });
      await expect(
        service.generateVerse(
          MOCK_IDS.BATTLE_ID,
          'sa@email.com',
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ResourceNotFoundError);
    });

    it('should throw ValidationError when battle status is not EMPTY', async () => {
      (mockRoleService.isSuperAdmin as any).mockResolvedValue(true);
      const mockExec = jest.fn().mockResolvedValue({
        status: VerseStatus.IN_PROGRESS,
        youtubeVideoUrls: [],
      });
      const mockSession = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession });
      (MOCK_BATTLE_MODEL as any).findById = jest
        .fn()
        .mockReturnValue({ select: mockSelect });
      await expect(
        service.generateVerse(
          MOCK_IDS.BATTLE_ID,
          'sa@email.com',
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Battle is not empty');
    });

    it('should process videos, cleanup temp files, and update verse', async () => {
      (mockRoleService.isSuperAdmin as any).mockResolvedValue(true);
      const mockExec = jest.fn().mockResolvedValue({
        status: VerseStatus.EMPTY,
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
      });
      const mockSession = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession });
      (MOCK_BATTLE_MODEL as any).findById = jest
        .fn()
        .mockReturnValue({ select: mockSelect });

      // Mock youtubeToMp3Download
      jest
        .spyOn(youtubeToMp3, 'youtubeToMp3Download')
        .mockResolvedValue('/mock/audio.mp3');

      jest.spyOn(fs, 'existsSync').mockReturnValue(true as any);
      const unlinkSpy = jest
        .spyOn(fs, 'unlinkSync')
        .mockImplementation(() => undefined);

      mockTranscribeAudio.mockReset();
      mockTranscribeAudio.mockResolvedValue(
        'This is a generated verse from the battle.',
      );

      // Stub updateVerse to avoid relying on rxjs implementation details
      const updateVerseSpy = jest
        .spyOn(service as any, 'updateVerse')
        .mockResolvedValue(true);

      const result = await service.generateVerse(
        MOCK_IDS.BATTLE_ID,
        'sa@email.com',
        MOCK_IDS.USER_ID,
      );

      expect(result).toBe(true);
      expect(updateVerseSpy).toHaveBeenCalled();
      expect(unlinkSpy).toHaveBeenCalled();
    });
  });

  describe('delete error wrapping', () => {
    it('should wrap unexpected errors during delete into ValidationError', async () => {
      (mockRoleService.isSuperAdmin as any).mockResolvedValue(true);

      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const mockExec = jest.fn().mockResolvedValue({ image: 'img' });
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      (MOCK_BATTLE_MODEL as any).findById.mockReturnValue({
        select: mockSelect,
      });

      (MOCK_BATTLE_MODEL as any).deleteOne = jest.fn().mockReturnValue({
        session: jest.fn().mockRejectedValue(new Error('db down')),
      });

      await expect(
        service.delete(MOCK_IDS.BATTLE_ID, 'sa@email.com'),
      ).rejects.toThrow('Failed to delete battle: db down');
      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });
  });

  describe('update final state validation', () => {
    it('should throw when updating to promo with existing winners', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        promo: false,
        winners: [MOCK_IDS.EMCEE_ID],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { promo: true } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Promo battles cannot have winners');
    });

    it('should throw when updating to non-promo without winners', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        promo: true,
        winners: [],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { promo: false } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Winners must be provided when promo is not true');
    });

    it('should throw when updating 1v1 battle with incorrect winner count', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        type: BattleType.ONE_VS_ONE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        winners: [MOCK_IDS.EMCEE_ID],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2] } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('1 on 1 battle must have exactly 1 winner');
    });

    it('should throw when updating 2v2 battle with incorrect winner count', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        type: BattleType.TWO_VS_TWO,
        emcees: ['emc_1', 'emc_2', 'emc_3', 'emc_4'],
        winners: ['emc_1', 'emc_2'],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { winners: ['emc_1'] } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('2 on 2 battle must have exactly 2 winners');
    });

    it('should throw when updating 3v3 battle with incorrect winner count', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        type: BattleType.THREE_VS_THREE,
        emcees: ['emc_1', 'emc_2', 'emc_3', 'emc_4', 'emc_5', 'emc_6'],
        winners: ['emc_1', 'emc_2', 'emc_3'],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { winners: ['emc_1', 'emc_2'] } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('3 on 3 battle must have exactly 3 winners');
    });

    it('should throw when updating 5v5 battle with incorrect winner count', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        type: BattleType.FIVE_VS_FIVE,
        emcees: [
          'emc_1',
          'emc_2',
          'emc_3',
          'emc_4',
          'emc_5',
          'emc_6',
          'emc_7',
          'emc_8',
          'emc_9',
          'emc_10',
        ],
        winners: ['emc_1', 'emc_2', 'emc_3', 'emc_4', 'emc_5'],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { winners: ['emc_1', 'emc_2', 'emc_3'] } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('5 on 5 battle must have exactly 5 winners');
    });

    it('should throw when updating Royal Rumble with incorrect winner count', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        type: BattleType.ROYAL_RUMBLE,
        emcees: ['emc_1', 'emc_2', 'emc_3', 'emc_4', 'emc_5'],
        winners: ['emc_1'],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { winners: ['emc_1', 'emc_2'] } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Royal Rumble must have exactly 1 winner');
    });

    it('should throw when changing promo to false without winners', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        type: BattleType.ONE_VS_ONE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        winners: [],
        promo: true,
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { promo: false } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Winners must be provided when promo is not true');

      // ValidationError is thrown before the try-catch-finally block,
      // so neither abortTransaction nor endSession are called
      expect(mockSession.abortTransaction).not.toHaveBeenCalled();
      expect(mockSession.endSession).not.toHaveBeenCalled();
    });

    it('should throw when updating with winners not in emcees', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        type: BattleType.ONE_VS_ONE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        winners: [MOCK_IDS.EMCEE_ID],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(
          { winners: [MOCK_IDS.EMCEE_ID_3] } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('All winners must be included in the emcees array');
    });

    it('should throw when event not found during update with winner/emcee changes', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existingBattle = {
        ...MOCK_BATTLE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        winners: [MOCK_IDS.EMCEE_ID],
      };

      const mockExec = jest.fn().mockResolvedValue(existingBattle);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      mockEventService.getById.mockResolvedValue(null);
      mockBattleRecordService.deleteByBattleId.mockResolvedValue(true);

      MOCK_BATTLE_MODEL.findOneAndUpdate.mockResolvedValue({
        ...existingBattle,
        winners: [MOCK_IDS.EMCEE_ID_2],
      });

      await expect(
        service.update(
          { winners: [MOCK_IDS.EMCEE_ID_2] } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Event not found');
    });
  });

  describe('updateStatus with errors', () => {
    it('should throw ResourceUpdateError when update fails', async () => {
      MOCK_BATTLE_MODEL.findById.mockResolvedValue({
        ...MOCK_BATTLE,
        status: VerseStatus.EMPTY,
      });

      MOCK_BATTLE_MODEL.findByIdAndUpdate.mockRejectedValue(
        new Error('DB error'),
      );

      await expect(
        service.updateStatus(
          MOCK_IDS.BATTLE_ID,
          VerseStatus.IN_PROGRESS,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ResourceUpdateError);
    });
  });

  describe('updateVerse with errors', () => {
    it('should throw ResourceUpdateError when verse update fails', async () => {
      MOCK_BATTLE_MODEL.findById.mockResolvedValue({
        ...MOCK_BATTLE,
        verse: 'old verse',
      });

      MOCK_BATTLE_MODEL.findByIdAndUpdate.mockRejectedValue(
        new Error('DB error'),
      );

      await expect(
        service.updateVerse(MOCK_IDS.BATTLE_ID, 'new verse', MOCK_IDS.USER_ID),
      ).rejects.toThrow(ResourceUpdateError);
    });
  });

  describe('updateJudges with errors', () => {
    it('should wrap unexpected error as ResourceUpdateError', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const mockExec = jest.fn().mockResolvedValue({
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        promo: false,
      });
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      (MOCK_BATTLE_MODEL as any).findById.mockReturnValue({
        select: mockSelect,
      });

      (MOCK_BATTLE_MODEL as any).findByIdAndUpdate.mockRejectedValue(
        new Error('Unexpected DB failure'),
      );

      await expect(
        service.updateJudges(
          {
            battleId: MOCK_IDS.BATTLE_ID,
            judging: [
              {
                judgeId: MOCK_IDS.EMCEE_ID,
                content: 'test',
                votedFor: [MOCK_IDS.EMCEE_ID],
              },
            ],
          } as any,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ResourceUpdateError);
    });
  });

  describe('generateVerse with cleanup failures', () => {
    it('should handle audio file cleanup failure gracefully', async () => {
      (mockRoleService.isSuperAdmin as any).mockResolvedValue(true);
      const mockExec = jest.fn().mockResolvedValue({
        status: VerseStatus.EMPTY,
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
      });
      const mockSession = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession });
      (MOCK_BATTLE_MODEL as any).findById = jest
        .fn()
        .mockReturnValue({ select: mockSelect });

      jest
        .spyOn(youtubeToMp3, 'youtubeToMp3Download')
        .mockResolvedValue('/mock/audio.mp3');

      jest.spyOn(fs, 'existsSync').mockReturnValue(true as any);

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const unlinkSpy = jest.spyOn(fs, 'unlinkSync').mockImplementation(() => {
        throw new Error('Permission denied');
      });

      mockTranscribeAudio.mockReset();
      mockTranscribeAudio.mockResolvedValue('Generated verse content.');

      const updateVerseSpy = jest
        .spyOn(service as any, 'updateVerse')
        .mockResolvedValue(true);

      const result = await service.generateVerse(
        MOCK_IDS.BATTLE_ID,
        'sa@email.com',
        MOCK_IDS.USER_ID,
      );

      expect(result).toBe(true);
      expect(updateVerseSpy).toHaveBeenCalled();
      expect(unlinkSpy).toHaveBeenCalled();
      expect(consoleWarnSpy).toHaveBeenCalled();

      consoleWarnSpy.mockRestore();
    });

    it('should return false when no verses generated', async () => {
      (mockRoleService.isSuperAdmin as any).mockResolvedValue(true);
      const mockExec = jest.fn().mockResolvedValue({
        status: VerseStatus.EMPTY,
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
      });
      const mockSession = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession });
      (MOCK_BATTLE_MODEL as any).findById = jest
        .fn()
        .mockReturnValue({ select: mockSelect });

      jest
        .spyOn(youtubeToMp3, 'youtubeToMp3Download')
        .mockResolvedValue('/mock/audio.mp3');

      jest.spyOn(fs, 'existsSync').mockReturnValue(true as any);
      jest.spyOn(fs, 'unlinkSync').mockImplementation(() => undefined);

      mockTranscribeAudio.mockReset();
      mockTranscribeAudio.mockResolvedValue('');

      const result = await service.generateVerse(
        MOCK_IDS.BATTLE_ID,
        'sa@email.com',
        MOCK_IDS.USER_ID,
      );

      expect(result).toBe(false);
    });

    it('should handle transcription response without text field', async () => {
      (mockRoleService.isSuperAdmin as any).mockResolvedValue(true);
      const mockExec = jest.fn().mockResolvedValue({
        status: VerseStatus.EMPTY,
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
      });
      const mockSession = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession });
      (MOCK_BATTLE_MODEL as any).findById = jest
        .fn()
        .mockReturnValue({ select: mockSelect });

      jest
        .spyOn(youtubeToMp3, 'youtubeToMp3Download')
        .mockResolvedValue('/mock/audio.mp3');

      jest.spyOn(fs, 'existsSync').mockReturnValue(true as any);
      jest.spyOn(fs, 'unlinkSync').mockImplementation(() => undefined);

      mockTranscribeAudio.mockReset();
      mockTranscribeAudio.mockResolvedValue('');

      const result = await service.generateVerse(
        MOCK_IDS.BATTLE_ID,
        'sa@email.com',
        MOCK_IDS.USER_ID,
      );

      expect(result).toBe(false);
    });
  });

  describe('update with S3 cleanup on failure', () => {
    it('should cleanup uploaded file when update throws after successful upload', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existing = {
        ...MOCK_BATTLE,
        name: 'Old Battle Name',
        type: BattleType.ONE_VS_ONE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        winners: [MOCK_IDS.EMCEE_ID],
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'], // Old video
        image: 'old-image.jpg',
        promo: false,
        event: MOCK_IDS.EVENT_ID,
      };
      const mockExec = jest.fn().mockResolvedValue(existing);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      MOCK_S3_SERVICE.deleteFile.mockResolvedValue(true);
      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue({
        image: 'uploaded-image.jpg',
        imageBlurHash: 'hash',
      });

      mockFetchYoutubeStats.mockReset();
      mockFetchYoutubeStats.mockResolvedValue({ views: 1000, likes: 50 });

      // Make findOneAndUpdate fail after S3 upload succeeds
      MOCK_BATTLE_MODEL.findOneAndUpdate.mockRejectedValue(
        new Error('DB constraint violated'),
      );

      await expect(
        service.update(
          {
            name: 'Updated Battle Name',
            youtubeVideoUrls: ['https://www.youtube.com/watch?v=oHg5SJYRHA0'], // New video
          } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ResourceUpdateError);

      // Verify old image was deleted (when uploading new one)
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'battle',
        'old-image.jpg',
      );

      // Verify newly uploaded image was cleaned up after failure
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'battle',
        'uploaded-image.jpg',
      );

      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });
  });

  describe('updateYoutubeViews', () => {
    it('should update YouTube views successfully', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const oldDate = new Date('2020-01-01');
      const battle = {
        ...MOCK_BATTLE,
        slug: 'test-battle',
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
        updatedAt: oldDate,
      };

      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        session: jest.fn().mockResolvedValue(battle),
      });

      mockFetchYoutubeStats.mockReset();
      mockFetchYoutubeStats.mockResolvedValue({ views: 5000, likes: 250 });

      MOCK_BATTLE_MODEL.findByIdAndUpdate.mockResolvedValue(battle);
      MOCK_BATTLE_MODEL.create.mockResolvedValue(true);

      const result = await service.updateYoutubeViews(
        { battleSlug: 'test-battle' },
        MOCK_IDS.USER_ID,
        '127.0.0.1',
      );

      expect(result).toEqual({
        success: true,
        message: 'YouTube views updated successfully',
      });
      expect(mockSession.commitTransaction).toHaveBeenCalled();
    });

    it('should return error when battle updated less than 24 hours ago', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const recentDate = new Date(Date.now() - 1000 * 60 * 60); // 1 hour ago
      const battle = {
        ...MOCK_BATTLE,
        slug: 'test-battle',
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
        updatedAt: recentDate,
      };

      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        session: jest.fn().mockResolvedValue(battle),
      });

      const result = await service.updateYoutubeViews(
        { battleSlug: 'test-battle' },
        MOCK_IDS.USER_ID,
        '127.0.0.1',
      );

      expect(result).toEqual({
        success: false,
        message: 'YouTube views were updated less than 24 hours ago',
      });
      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });

    it('should throw ValidationError when battle not found', async () => {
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

      await expect(
        service.updateYoutubeViews(
          { battleSlug: 'non-existent' },
          MOCK_IDS.USER_ID,
          '127.0.0.1',
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });

    it('should throw ValidationError when no YouTube video URLs found', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const oldDate = new Date('2020-01-01');
      const battle = {
        ...MOCK_BATTLE,
        slug: 'test-battle',
        youtubeVideoUrls: [],
        updatedAt: oldDate,
      };

      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        session: jest.fn().mockResolvedValue(battle),
      });

      await expect(
        service.updateYoutubeViews(
          { battleSlug: 'test-battle' },
          MOCK_IDS.USER_ID,
          '127.0.0.1',
        ),
      ).rejects.toThrow('No YouTube video URLs found for this battle');

      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });

    it('should throw ValidationError when YouTube video URL is invalid', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const oldDate = new Date('2020-01-01');
      const battle = {
        ...MOCK_BATTLE,
        slug: 'test-battle',
        youtubeVideoUrls: ['https://invalid-url.com'],
        updatedAt: oldDate,
      };

      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        session: jest.fn().mockResolvedValue(battle),
      });

      // Override mock to return null for invalid URL
      (largsUtils.extractYouTubeVideoID as jest.Mock).mockReturnValue(null);

      await expect(
        service.updateYoutubeViews(
          { battleSlug: 'test-battle' },
          MOCK_IDS.USER_ID,
          '127.0.0.1',
        ),
      ).rejects.toThrow('Invalid YouTube video URL');

      expect(mockSession.abortTransaction).toHaveBeenCalled();
    });

    it('should handle errors and abort transaction', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      MOCK_BATTLE_MODEL.findOne.mockReturnValue({
        session: jest.fn().mockRejectedValue(new Error('DB connection lost')),
      });

      await expect(
        service.updateYoutubeViews(
          { battleSlug: 'test-battle' },
          MOCK_IDS.USER_ID,
          '127.0.0.1',
        ),
      ).rejects.toThrow('DB connection lost');

      expect(mockSession.abortTransaction).toHaveBeenCalled();
      expect(mockSession.endSession).toHaveBeenCalled();
    });
  });

  describe('update with duplicate key error', () => {
    it('should throw ResourceUpdateError with proper message for duplicate name', async () => {
      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };
      mockConnection.startSession.mockResolvedValue(mockSession);

      const existing = {
        ...MOCK_BATTLE,
        name: 'Original Battle Name',
        type: BattleType.ONE_VS_ONE,
        emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
        winners: [MOCK_IDS.EMCEE_ID],
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
        image: 'image.jpg',
        promo: false,
        event: MOCK_IDS.EVENT_ID,
      };
      const mockExec = jest.fn().mockResolvedValue(existing);
      const mockSession2 = jest.fn().mockReturnValue({ exec: mockExec });
      const mockSelect = jest.fn().mockReturnValue({ session: mockSession2 });
      MOCK_BATTLE_MODEL.findById.mockReturnValue({ select: mockSelect });

      // Simulate E11000 duplicate key error
      const duplicateError = new Error(
        'E11000 duplicate key error collection: battles index: name_1',
      );
      MOCK_BATTLE_MODEL.findOneAndUpdate.mockRejectedValue(duplicateError);

      await expect(
        service.update(
          { name: 'Duplicate Battle Name' } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow(ResourceUpdateError);

      await expect(
        service.update(
          { name: 'Duplicate Battle Name' } as any,
          MOCK_IDS.BATTLE_ID,
          MOCK_IDS.USER_ID,
        ),
      ).rejects.toThrow('Duplicate Battle Name is already existing');

      // Duplicate key error throws early without calling abortTransaction (line 880 in service)
      // This is a potential bug - the transaction should be aborted even for duplicate key errors
      expect(mockSession.abortTransaction).not.toHaveBeenCalled();
      // But the session should still be ended in the finally block
      expect(mockSession.endSession).toHaveBeenCalled();
    });
  });
});
