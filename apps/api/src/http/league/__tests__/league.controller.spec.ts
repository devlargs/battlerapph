import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_LEAGUE_SELECT, MOCK_LEAGUE_SERVICE } from '../../../mocks';
import { LeagueService } from '../../../modules/league/league.service';
import { LeagueController } from '../league.controller';

describe('LeagueController', () => {
  let controller: LeagueController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LeagueController],
      providers: [
        {
          provide: LeagueService,
          useValue: MOCK_LEAGUE_SERVICE,
        },
      ],
    }).compile();

    controller = module.get<LeagueController>(LeagueController);

    jest.clearAllMocks();
  });

  describe('getAllLeagues', () => {
    it('should return all leagues', async () => {
      MOCK_LEAGUE_SERVICE.getAllLeagues.mockResolvedValue([MOCK_LEAGUE_SELECT]);

      const result = await controller.getAllLeagues();

      expect(MOCK_LEAGUE_SERVICE.getAllLeagues).toHaveBeenCalled();
      expect(result).toEqual([MOCK_LEAGUE_SELECT]);
    });
  });
});
