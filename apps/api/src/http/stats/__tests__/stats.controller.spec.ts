import { Test, TestingModule } from '@nestjs/testing';
import { StatsController } from '../stats.controller';
import { StatsService } from '../stats.service';
import { AllStatsResponse } from '../stats.types';

const MOCK_STATS: AllStatsResponse = {
  em: { c: 1, i: 100 },
  lg: { c: 0, i: 0 },
  lc: { c: 0, i: 0 },
  ev: { c: 0, i: 0 },
  bt: { c: 0, i: 0 },
  vr: { c: 0, i: 0 },
};

describe('StatsController', () => {
  let controller: StatsController;
  const statsService = { getAllStats: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StatsController],
      providers: [
        {
          provide: StatsService,
          useValue: statsService,
        },
      ],
    }).compile();

    controller = module.get<StatsController>(StatsController);

    jest.clearAllMocks();
  });

  describe('getAllStats', () => {
    it('should return the completeness stats', async () => {
      statsService.getAllStats.mockResolvedValue(MOCK_STATS);

      const result = await controller.getAllStats();

      expect(statsService.getAllStats).toHaveBeenCalled();
      expect(result).toEqual(MOCK_STATS);
    });
  });
});
