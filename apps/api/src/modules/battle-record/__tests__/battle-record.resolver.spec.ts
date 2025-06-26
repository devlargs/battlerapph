import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_BATTLE_RECORD_SERVICE,
  MOCK_EMCEE_LEAGUE_STATS,
  MOCK_EMCEE_STATS,
  MOCK_EMCEE_TYPE_STATS,
  MOCK_IDS,
} from 'src/mocks';
import { BattleType } from '../../battle/battle.enum';
import { BattleRecordResolver } from '../battle-record.resolver';
import { BattleRecordService } from '../battle-record.service';

describe('BattleRecordResolver', () => {
  let resolver: BattleRecordResolver;
  let mockBattleRecordService: typeof MOCK_BATTLE_RECORD_SERVICE;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BattleRecordResolver,
        {
          provide: BattleRecordService,
          useValue: MOCK_BATTLE_RECORD_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<BattleRecordResolver>(BattleRecordResolver);
    mockBattleRecordService = module.get(BattleRecordService);

    jest.clearAllMocks();
  });

  describe('emceeStats', () => {
    it('should return emcee stats for a participant', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;

      const result = await resolver.emceeStats(participantId);

      expect(mockBattleRecordService.emceeStats).toHaveBeenCalledWith(
        participantId,
      );
      expect(result).toEqual(MOCK_EMCEE_STATS);
    });
  });

  describe('emceeLeagueStats', () => {
    it('should return emcee league stats for a participant and league', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;
      const leagueId = MOCK_IDS.LEAGUE_ID;

      const result = await resolver.emceeLeagueStats(participantId, leagueId);

      expect(mockBattleRecordService.emceeLeagueStats).toHaveBeenCalledWith(
        participantId,
        leagueId,
      );
      expect(result).toEqual(MOCK_EMCEE_LEAGUE_STATS);
    });
  });

  describe('emceeTypeStats', () => {
    it('should return emcee type stats for a participant and battle type', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;
      const battleType = BattleType.ONE_VS_ONE;

      const result = await resolver.emceeTypeStats(participantId, battleType);

      expect(mockBattleRecordService.emceeTypeStats).toHaveBeenCalledWith(
        participantId,
        battleType,
      );
      expect(result).toEqual(MOCK_EMCEE_TYPE_STATS);
    });

    it('should handle different battle types', async () => {
      const participantId = MOCK_IDS.EMCEE_ID;
      const battleType = BattleType.ROYAL_RUMBLE;

      await resolver.emceeTypeStats(participantId, battleType);

      expect(mockBattleRecordService.emceeTypeStats).toHaveBeenCalledWith(
        participantId,
        battleType,
      );
    });
  });
});
