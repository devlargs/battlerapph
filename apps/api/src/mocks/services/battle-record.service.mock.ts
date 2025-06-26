import {
  MOCK_EMCEE_LEAGUE_STATS,
  MOCK_EMCEE_STATS,
  MOCK_EMCEE_TYPE_STATS,
} from '../common/battle-record-stats.mock';
import {
  MOCK_BATTLE_RECORD,
  MOCK_BATTLE_RECORD_2,
} from '../models/battle-record.model.mock';

export const MOCK_BATTLE_RECORD_SERVICE = {
  create: jest.fn().mockResolvedValue(MOCK_BATTLE_RECORD),
  createMany: jest
    .fn()
    .mockResolvedValue([MOCK_BATTLE_RECORD, MOCK_BATTLE_RECORD_2]),
  deleteByBattleId: jest.fn().mockResolvedValue(undefined),
  emceeStats: jest.fn().mockResolvedValue(MOCK_EMCEE_STATS),
  emceeLeagueStats: jest.fn().mockResolvedValue(MOCK_EMCEE_LEAGUE_STATS),
  emceeTypeStats: jest.fn().mockResolvedValue(MOCK_EMCEE_TYPE_STATS),
};
