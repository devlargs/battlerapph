import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Battle } from '../../../modules/battle/battle.model';
import { Emcee } from '../../../modules/emcee/emcee.model';
import { Event } from '../../../modules/event/event.model';
import { League } from '../../../modules/league/league.model';
import { Location } from '../../../modules/location/location.model';
import { StatsService } from '../stats.service';

const createModelMock = () => ({ countDocuments: jest.fn() });

describe('StatsService', () => {
  let service: StatsService;

  const emceeModel = createModelMock();
  const leagueModel = createModelMock();
  const locationModel = createModelMock();
  const eventModel = createModelMock();
  const battleModel = createModelMock();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StatsService,
        { provide: getModelToken(Emcee.name), useValue: emceeModel },
        { provide: getModelToken(League.name), useValue: leagueModel },
        { provide: getModelToken(Location.name), useValue: locationModel },
        { provide: getModelToken(Event.name), useValue: eventModel },
        { provide: getModelToken(Battle.name), useValue: battleModel },
      ],
    }).compile();

    service = module.get<StatsService>(StatsService);

    jest.clearAllMocks();
  });

  it('should split each collection into complete and incomplete counts', async () => {
    emceeModel.countDocuments.mockImplementation((filter?: any) =>
      Promise.resolve(filter ? 1 : 101),
    );
    leagueModel.countDocuments.mockResolvedValue(0);
    locationModel.countDocuments.mockResolvedValue(0);
    eventModel.countDocuments.mockResolvedValue(0);
    battleModel.countDocuments.mockImplementation((filter?: any) => {
      if (!filter) return Promise.resolve(10);
      return Promise.resolve(filter.isComplete ? 4 : 3);
    });

    const result = await service.getAllStats();

    expect(result).toEqual({
      em: { c: 1, i: 100 },
      lg: { c: 0, i: 0 },
      lc: { c: 0, i: 0 },
      ev: { c: 0, i: 0 },
      bt: { c: 4, i: 6 },
      vr: { c: 3, i: 7 },
    });
  });
});
