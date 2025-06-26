import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_COLLECTION_TYPES, MOCK_DEV_STATS } from '../../../mocks';
import { BattleService } from '../../battle/battle.service';
import { EmceeService } from '../../emcee/emcee.service';
import { EventService } from '../../event/event.service';
import { LeagueService } from '../../league/league.service';
import { LocationService } from '../../location/location.service';
import { S3Service } from '../../s3/s3.service';
import { UserService } from '../../user/user.service';
import { DevStatsService } from '../dev-stats.service';

describe('DevStatsService', () => {
  let service: DevStatsService;
  let mockS3Service: any;
  let mockEmceeService: any;
  let mockLocationService: any;
  let mockEventService: any;
  let mockUserService: any;
  let mockLeagueService: any;
  let mockBattleService: any;

  beforeEach(async () => {
    mockS3Service = {
      getImageCount: jest.fn(),
    };

    mockEmceeService = {
      countDocuments: jest.fn(),
    };

    mockLocationService = {
      countDocuments: jest.fn(),
    };

    mockEventService = {
      countDocuments: jest.fn(),
    };

    mockUserService = {
      countDocuments: jest.fn(),
    };

    mockLeagueService = {
      countDocuments: jest.fn(),
    };

    mockBattleService = {
      countDocuments: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DevStatsService,
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
        {
          provide: EmceeService,
          useValue: mockEmceeService,
        },
        {
          provide: LocationService,
          useValue: mockLocationService,
        },
        {
          provide: EventService,
          useValue: mockEventService,
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: LeagueService,
          useValue: mockLeagueService,
        },
        {
          provide: BattleService,
          useValue: mockBattleService,
        },
      ],
    }).compile();

    service = module.get<DevStatsService>(DevStatsService);

    // Mock the logger to suppress console output
    (service as any).logger = {
      error: jest.fn(),
      log: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    jest.clearAllMocks();
  });

  describe('getDevStats', () => {
    it('should return full dev stats when no collections specified', async () => {
      mockS3Service.getImageCount
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(15)
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(8)
        .mockResolvedValueOnce(12);

      mockEmceeService.countDocuments
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(25);
      mockLocationService.countDocuments
        .mockResolvedValueOnce(15)
        .mockResolvedValueOnce(30);
      mockEventService.countDocuments
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(40);
      mockUserService.countDocuments
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(10);
      mockLeagueService.countDocuments
        .mockResolvedValueOnce(8)
        .mockResolvedValueOnce(12);
      mockBattleService.countDocuments
        .mockResolvedValueOnce(12)
        .mockResolvedValueOnce(18);

      const result = await service.getDevStats();

      expect(result).toEqual(MOCK_DEV_STATS.FULL_STATS);
      expect(mockS3Service.getImageCount).toHaveBeenCalledTimes(6);
      expect(mockEmceeService.countDocuments).toHaveBeenCalledTimes(2);
      expect(mockLocationService.countDocuments).toHaveBeenCalledTimes(2);
      expect(mockEventService.countDocuments).toHaveBeenCalledTimes(2);
      expect(mockUserService.countDocuments).toHaveBeenCalledTimes(2);
      expect(mockLeagueService.countDocuments).toHaveBeenCalledTimes(2);
      expect(mockBattleService.countDocuments).toHaveBeenCalledTimes(2);
    });

    it('should return partial dev stats when specific collections specified', async () => {
      mockS3Service.getImageCount
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(12);

      mockEmceeService.countDocuments
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(25);
      mockBattleService.countDocuments
        .mockResolvedValueOnce(12)
        .mockResolvedValueOnce(18);

      const result = await service.getDevStats(MOCK_COLLECTION_TYPES.PARTIAL);

      expect(result).toEqual(MOCK_DEV_STATS.PARTIAL_STATS);
      expect(mockS3Service.getImageCount).toHaveBeenCalledTimes(2);
      expect(mockEmceeService.countDocuments).toHaveBeenCalledTimes(2);
      expect(mockBattleService.countDocuments).toHaveBeenCalledTimes(2);
      expect(mockLocationService.countDocuments).not.toHaveBeenCalled();
      expect(mockEventService.countDocuments).not.toHaveBeenCalled();
      expect(mockUserService.countDocuments).not.toHaveBeenCalled();
      expect(mockLeagueService.countDocuments).not.toHaveBeenCalled();
    });

    it('should handle image count mismatch correctly', async () => {
      mockS3Service.getImageCount.mockResolvedValue(10);
      mockEmceeService.countDocuments
        .mockResolvedValueOnce(8)
        .mockResolvedValueOnce(25);

      const result = await service.getDevStats(['emcees']);

      expect(result.emcees).toEqual(MOCK_DEV_STATS.COLLECTION_STATS_MISMATCH);
      expect(mockS3Service.getImageCount).toHaveBeenCalledWith('emcee');
      expect(mockEmceeService.countDocuments).toHaveBeenCalledWith(true);
      expect(mockEmceeService.countDocuments).toHaveBeenCalledWith();
    });

    it('should handle empty collections array', async () => {
      const result = await service.getDevStats([]);

      expect(result).toEqual({});
      expect(mockS3Service.getImageCount).not.toHaveBeenCalled();
    });

    it('should handle service errors gracefully', async () => {
      const error = new Error('Service error');
      mockS3Service.getImageCount.mockRejectedValue(error);

      await expect(service.getDevStats(['emcees'])).rejects.toThrow(
        'Service error',
      );
    });

    it('should handle individual collection errors', async () => {
      const error = new Error('Emcee service error');
      mockEmceeService.countDocuments.mockRejectedValue(error);

      await expect(service.getDevStats(['emcees'])).rejects.toThrow(
        'Emcee service error',
      );
    });
  });

  describe('getCollectionStats', () => {
    it('should get stats for emcees collection', async () => {
      mockS3Service.getImageCount.mockResolvedValue(10);
      mockEmceeService.countDocuments
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(25);

      const result = await (service as any).getCollectionStats('emcees');

      expect(result).toEqual(MOCK_DEV_STATS.COLLECTION_STATS);
      expect(mockS3Service.getImageCount).toHaveBeenCalledWith('emcee');
      expect(mockEmceeService.countDocuments).toHaveBeenCalledWith(true);
      expect(mockEmceeService.countDocuments).toHaveBeenCalledWith();
    });

    it('should get stats for locations collection', async () => {
      mockS3Service.getImageCount.mockResolvedValue(15);
      mockLocationService.countDocuments
        .mockResolvedValueOnce(15)
        .mockResolvedValueOnce(30);

      const result = await (service as any).getCollectionStats('locations');

      expect(result).toEqual({
        imagesCount: {
          s3: 15,
          mongodb: 15,
          tally: true,
        },
        collectionCount: 30,
      });
      expect(mockS3Service.getImageCount).toHaveBeenCalledWith('location');
      expect(mockLocationService.countDocuments).toHaveBeenCalledWith(true);
      expect(mockLocationService.countDocuments).toHaveBeenCalledWith();
    });

    it('should handle invalid collection type', async () => {
      await expect(
        (service as any).getCollectionStats('invalid' as any),
      ).rejects.toThrow();
    });
  });
});
