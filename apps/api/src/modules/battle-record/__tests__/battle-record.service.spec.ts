import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ClientSession } from 'mongoose';
import {
  MOCK_BATTLE_RECORD,
  MOCK_BATTLE_RECORD_2,
  MOCK_BATTLE_RECORD_3,
  MOCK_BATTLE_RECORD_MODEL,
  MOCK_CREATE_BATTLE_RECORD_INPUT,
  MOCK_CREATE_BATTLE_RECORD_INPUTS,
  MOCK_EMPTY_BATTLE_STATS,
  MOCK_IDS,
  MOCK_LEAGUE_MODEL,
  MOCK_MIXED_BATTLE_STATS,
  MOCK_WINNING_BATTLE_STATS,
} from 'src/mocks';
import { BattleType } from '../../battle/battle.enum';
import { League } from '../../league/league.model';
import { BattleRecord } from '../battle-record.model';
import { BattleRecordService } from '../battle-record.service';

describe('BattleRecordService', () => {
  let service: BattleRecordService;
  let mockBattleRecordModel: typeof MOCK_BATTLE_RECORD_MODEL;
  let mockLeagueModel: typeof MOCK_LEAGUE_MODEL;
  let mockConnection: { startSession: jest.Mock };

  beforeEach(async () => {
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
        BattleRecordService,
        {
          provide: getModelToken(BattleRecord.name),
          useValue: MOCK_BATTLE_RECORD_MODEL,
        },
        {
          provide: getModelToken(League.name),
          useValue: MOCK_LEAGUE_MODEL,
        },
        {
          provide: getConnectionToken(),
          useValue: mockConnection,
        },
      ],
    }).compile();

    service = module.get<BattleRecordService>(BattleRecordService);
    mockBattleRecordModel = module.get(getModelToken(BattleRecord.name));
    mockLeagueModel = module.get(getModelToken(League.name));

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a single battle record', async () => {
      const result = await service.create(MOCK_CREATE_BATTLE_RECORD_INPUT);

      expect(mockBattleRecordModel.create).toHaveBeenCalledWith(
        [MOCK_CREATE_BATTLE_RECORD_INPUT],
        {
          session: undefined,
        },
      );
      expect(result).toEqual(MOCK_BATTLE_RECORD);
    });

    it('should create a battle record with session', async () => {
      const session = {} as ClientSession;

      const result = await service.create(
        MOCK_CREATE_BATTLE_RECORD_INPUT,
        session,
      );

      expect(mockBattleRecordModel.create).toHaveBeenCalledWith(
        [MOCK_CREATE_BATTLE_RECORD_INPUT],
        {
          session,
        },
      );
      expect(result).toEqual(MOCK_BATTLE_RECORD);
    });
  });

  describe('createMany', () => {
    it('should create multiple battle records', async () => {
      const result = await service.createMany(MOCK_CREATE_BATTLE_RECORD_INPUTS);

      expect(mockBattleRecordModel.create).toHaveBeenCalledWith(
        MOCK_CREATE_BATTLE_RECORD_INPUTS,
        {
          session: undefined,
          ordered: true,
        },
      );
      expect(result).toEqual([MOCK_BATTLE_RECORD, MOCK_BATTLE_RECORD_2]);
    });

    it('should create multiple battle records with session', async () => {
      const session = {} as ClientSession;

      const result = await service.createMany(
        MOCK_CREATE_BATTLE_RECORD_INPUTS,
        session,
      );

      expect(mockBattleRecordModel.create).toHaveBeenCalledWith(
        MOCK_CREATE_BATTLE_RECORD_INPUTS,
        {
          session,
          ordered: true,
        },
      );
      expect(result).toEqual([MOCK_BATTLE_RECORD, MOCK_BATTLE_RECORD_2]);
    });
  });

  describe('deleteByBattleId', () => {
    it('should delete battle records by battle ID', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;

      await service.deleteByBattleId(battleId);

      expect(mockBattleRecordModel.deleteMany).toHaveBeenCalledWith({
        battleId,
      });
    });

    it('should delete battle records by battle ID with session', async () => {
      const battleId = MOCK_IDS.BATTLE_ID;
      const session = {} as ClientSession;

      await service.deleteByBattleId(battleId, session);

      expect(mockBattleRecordModel.deleteMany).toHaveBeenCalledWith({
        battleId,
      });
    });
  });

  describe('emceeStats', () => {
    it('should return emcee stats with overall, by league, and by type statistics', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;
      const mockRecords = [
        MOCK_BATTLE_RECORD,
        MOCK_BATTLE_RECORD_2,
        MOCK_BATTLE_RECORD_3,
      ];
      const mockLeagues = [
        { _id: MOCK_IDS.LEAGUE_ID, name: 'Test League' },
        { _id: MOCK_IDS.LEAGUE_ID_2, name: 'Test League 2' },
      ];

      mockBattleRecordModel.find.mockResolvedValue(mockRecords);
      mockLeagueModel.find.mockResolvedValue(mockLeagues);

      const result = await service.emceeStats(participantId);

      expect(mockBattleRecordModel.find).toHaveBeenCalledWith({
        participantId,
      });
      expect(mockLeagueModel.find).toHaveBeenCalledWith({
        _id: { $in: [MOCK_IDS.LEAGUE_ID, MOCK_IDS.LEAGUE_ID_2] },
      });
      expect(result).toHaveProperty('overall');
      expect(result).toHaveProperty('byLeague');
      expect(result).toHaveProperty('byType');
    });

    it('should handle empty records', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;

      mockBattleRecordModel.find.mockResolvedValue([]);
      mockLeagueModel.find.mockResolvedValue([]);

      const result = await service.emceeStats(participantId);

      expect(result.overall).toEqual(MOCK_EMPTY_BATTLE_STATS);
      expect(result.byLeague).toEqual([]);
      expect(result.byType).toBeDefined();
    });
  });

  describe('emceeLeagueStats', () => {
    it('should return emcee league stats for specific league', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;
      const leagueId = MOCK_IDS.LEAGUE_ID;
      const mockRecords = [MOCK_BATTLE_RECORD, MOCK_BATTLE_RECORD_3];

      mockBattleRecordModel.find.mockResolvedValue(mockRecords);

      const result = await service.emceeLeagueStats(participantId, leagueId);

      expect(mockBattleRecordModel.find).toHaveBeenCalledWith({
        participantId,
        leagueId,
      });
      expect(result).toHaveProperty('overall');
      expect(result).toHaveProperty('byType');
    });

    it('should handle empty records for league', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;
      const leagueId = MOCK_IDS.LEAGUE_ID;

      mockBattleRecordModel.find.mockResolvedValue([]);

      const result = await service.emceeLeagueStats(participantId, leagueId);

      expect(result.overall).toEqual(MOCK_EMPTY_BATTLE_STATS);
      expect(result.byType).toBeDefined();
    });
  });

  describe('emceeTypeStats', () => {
    it('should return emcee type stats for specific battle type', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;
      const battleType = BattleType.ONE_VS_ONE;
      const mockRecords = [MOCK_BATTLE_RECORD, MOCK_BATTLE_RECORD_3];
      const mockLeagues = [{ _id: MOCK_IDS.LEAGUE_ID, name: 'Test League' }];

      mockBattleRecordModel.find.mockResolvedValue(mockRecords);
      mockLeagueModel.find.mockResolvedValue(mockLeagues);

      const result = await service.emceeTypeStats(participantId, battleType);

      expect(mockBattleRecordModel.find).toHaveBeenCalledWith({
        participantId,
        battleType,
      });
      expect(mockLeagueModel.find).toHaveBeenCalledWith({
        _id: { $in: [MOCK_IDS.LEAGUE_ID] },
      });
      expect(result).toHaveProperty('overall');
      expect(result).toHaveProperty('byLeague');
    });

    it('should handle empty records for battle type', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;
      const battleType = BattleType.ROYAL_RUMBLE;

      mockBattleRecordModel.find.mockResolvedValue([]);
      mockLeagueModel.find.mockResolvedValue([]);

      const result = await service.emceeTypeStats(participantId, battleType);

      expect(result.overall).toEqual(MOCK_EMPTY_BATTLE_STATS);
      expect(result.byLeague).toEqual([]);
    });
  });

  describe('calculateStats', () => {
    it('should calculate correct stats for winning records', () => {
      const records = [
        MOCK_BATTLE_RECORD,
        MOCK_BATTLE_RECORD_3,
      ] as unknown as BattleRecord[];

      const stats = service['calculateStats'](records);

      expect(stats).toEqual(MOCK_WINNING_BATTLE_STATS);
    });

    it('should calculate correct stats for mixed records', () => {
      const records = [
        MOCK_BATTLE_RECORD,
        MOCK_BATTLE_RECORD_2,
        MOCK_BATTLE_RECORD_3,
      ] as unknown as BattleRecord[];

      const stats = service['calculateStats'](records);

      expect(stats).toEqual(MOCK_MIXED_BATTLE_STATS);
    });

    it('should calculate correct stats for losing records', () => {
      const records = [MOCK_BATTLE_RECORD_2] as unknown as BattleRecord[];

      const stats = service['calculateStats'](records);

      expect(stats).toEqual({
        wins: 0,
        losses: 1,
        total: 1,
        winRate: 0,
      });
    });

    it('should handle empty records', () => {
      const records: BattleRecord[] = [];

      const stats = service['calculateStats'](records);

      expect(stats).toEqual(MOCK_EMPTY_BATTLE_STATS);
    });
  });
});
