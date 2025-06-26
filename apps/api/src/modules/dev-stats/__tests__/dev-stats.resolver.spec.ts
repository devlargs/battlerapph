import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_COLLECTION_TYPES,
  MOCK_DEV_STATS,
  MOCK_DEV_STATS_SERVICE,
} from '../../../mocks';
import { DevStatsResolver } from '../dev-stats.resolver';
import { DevStatsService } from '../dev-stats.service';

describe('DevStatsResolver', () => {
  let resolver: DevStatsResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DevStatsResolver,
        {
          provide: DevStatsService,
          useValue: MOCK_DEV_STATS_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<DevStatsResolver>(DevStatsResolver);

    jest.clearAllMocks();
  });

  describe('getDevStats', () => {
    it('should return full dev stats when no collections specified', async () => {
      MOCK_DEV_STATS_SERVICE.getDevStats.mockResolvedValue(
        MOCK_DEV_STATS.FULL_STATS,
      );

      const result = await resolver.getDevStats();

      expect(MOCK_DEV_STATS_SERVICE.getDevStats).toHaveBeenCalledWith(
        undefined,
      );
      expect(result).toEqual(MOCK_DEV_STATS.FULL_STATS);
    });

    it('should return partial dev stats when specific collections specified', async () => {
      MOCK_DEV_STATS_SERVICE.getDevStats.mockResolvedValue(
        MOCK_DEV_STATS.PARTIAL_STATS,
      );

      const result = await resolver.getDevStats(MOCK_COLLECTION_TYPES.PARTIAL);

      expect(MOCK_DEV_STATS_SERVICE.getDevStats).toHaveBeenCalledWith(
        MOCK_COLLECTION_TYPES.PARTIAL,
      );
      expect(result).toEqual(MOCK_DEV_STATS.PARTIAL_STATS);
    });

    it('should return single collection stats when one collection specified', async () => {
      const singleStats = {
        emcees: MOCK_DEV_STATS.COLLECTION_STATS,
      };
      MOCK_DEV_STATS_SERVICE.getDevStats.mockResolvedValue(singleStats);

      const result = await resolver.getDevStats(MOCK_COLLECTION_TYPES.SINGLE);

      expect(MOCK_DEV_STATS_SERVICE.getDevStats).toHaveBeenCalledWith(
        MOCK_COLLECTION_TYPES.SINGLE,
      );
      expect(result).toEqual(singleStats);
    });

    it('should handle empty collections array', async () => {
      const emptyStats = {};
      MOCK_DEV_STATS_SERVICE.getDevStats.mockResolvedValue(emptyStats);

      const result = await resolver.getDevStats([]);

      expect(MOCK_DEV_STATS_SERVICE.getDevStats).toHaveBeenCalledWith([]);
      expect(result).toEqual(emptyStats);
    });

    it('should propagate service errors', async () => {
      const error = new Error('Service error');
      MOCK_DEV_STATS_SERVICE.getDevStats.mockRejectedValue(error);

      await expect(resolver.getDevStats()).rejects.toThrow('Service error');
      expect(MOCK_DEV_STATS_SERVICE.getDevStats).toHaveBeenCalledWith(
        undefined,
      );
    });
  });
});
