import { HttpService } from '@nestjs/axios';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_BATTLE, MOCK_BATTLE_MODEL, MOCK_IDS } from 'src/mocks';
import { ResourceNotFoundError } from 'src/types/errors';
import { BattleRecordService } from '../../battle-record/battle-record.service';
import { RoleService } from '../../common/role/role.service';
import { Emcee } from '../../emcee/emcee.model';
import { Event } from '../../event/event.model';
import { EventService } from '../../event/event.service';
import { JudgeService } from '../../judge/judge.service';
import { League } from '../../league/league.model';
import { S3Service } from '../../s3/s3.service';
import { Battle } from '../battle.model';
import { BattleService } from '../battle.service';
import { YoutubeViews } from '../youtube-views.model';

describe('BattleService.getRelatedDataByYoutubeId', () => {
  let service: BattleService;
  let mockBattleRecordService: {
    emceeStats: jest.Mock;
    getByBattleId: jest.Mock;
  };

  const populatedBattle = {
    ...MOCK_BATTLE,
    event: {
      _id: MOCK_IDS.EVENT_ID,
      name: 'Test Event',
      league: { _id: MOCK_IDS.LEAGUE_ID, name: 'FlipTop', founder: [] },
      location: { _id: MOCK_IDS.LOCATION_ID, name: 'Test Venue' },
    },
    emcees: [
      {
        _id: MOCK_IDS.EMCEE_ID,
        alias: 'Emcee One',
        toObject: () => ({ _id: MOCK_IDS.EMCEE_ID, alias: 'Emcee One' }),
      },
    ],
    winners: [],
    judging: [],
    toObject: () => ({
      ...MOCK_BATTLE,
      event: {
        _id: MOCK_IDS.EVENT_ID,
        name: 'Test Event',
        league: { _id: MOCK_IDS.LEAGUE_ID, name: 'FlipTop', founder: [] },
        location: { _id: MOCK_IDS.LOCATION_ID, name: 'Test Venue' },
      },
      emcees: [{ _id: MOCK_IDS.EMCEE_ID, alias: 'Emcee One' }],
      winners: [],
      judging: [],
    }),
    populate: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    mockBattleRecordService = {
      emceeStats: jest.fn().mockResolvedValue({
        overall: { wins: 2, losses: 1, total: 3, winRate: 67 },
        byLeague: [],
        byType: {},
      }),
      getByBattleId: jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BattleService,
        { provide: getModelToken(Battle.name), useValue: MOCK_BATTLE_MODEL },
        { provide: getModelToken(Emcee.name), useValue: MOCK_BATTLE_MODEL },
        { provide: getModelToken(Event.name), useValue: MOCK_BATTLE_MODEL },
        { provide: getModelToken(League.name), useValue: MOCK_BATTLE_MODEL },
        {
          provide: getModelToken(YoutubeViews.name),
          useValue: MOCK_BATTLE_MODEL,
        },
        { provide: S3Service, useValue: {} },
        { provide: BattleRecordService, useValue: mockBattleRecordService },
        { provide: EventService, useValue: {} },
        { provide: RoleService, useValue: {} },
        {
          provide: JudgeService,
          useValue: { getByIds: jest.fn().mockResolvedValue([]) },
        },
        { provide: HttpService, useValue: {} },
        {
          provide: getConnectionToken(),
          useValue: {
            startSession: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BattleService>(BattleService);
    jest.clearAllMocks();
  });

  it('should return populated battle data when youtubeId matches', async () => {
    MOCK_BATTLE_MODEL.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue(populatedBattle),
    });

    const result = await service.getRelatedDataByYoutubeId('dQw4w9WgXcQ');

    expect(result.battle.name).toBe(MOCK_BATTLE.name);
    expect(result.battle.event.league.name).toBe('FlipTop');
    expect(result.battle.emcees[0].wins).toBe(2);
    expect(mockBattleRecordService.getByBattleId).toHaveBeenCalledWith(
      MOCK_IDS.BATTLE_ID,
    );
  });

  it('should throw when no battle exists for the YouTube ID', async () => {
    MOCK_BATTLE_MODEL.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.getRelatedDataByYoutubeId('missing-video'),
    ).rejects.toThrow(ResourceNotFoundError);
  });
});
