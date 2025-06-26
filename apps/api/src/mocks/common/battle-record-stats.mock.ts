import { BattleType } from '../../modules/battle/battle.enum';
import { MOCK_IDS } from '../constants.mock';

export const MOCK_EMPTY_BATTLE_STATS = {
  wins: 0,
  losses: 0,
  total: 0,
  winRate: 0,
};

export const MOCK_EMPTY_TYPE_STATS = {
  [BattleType.ONE_VS_ONE]: MOCK_EMPTY_BATTLE_STATS,
  [BattleType.TWO_VS_TWO]: MOCK_EMPTY_BATTLE_STATS,
  [BattleType.THREE_VS_THREE]: MOCK_EMPTY_BATTLE_STATS,
  [BattleType.FIVE_VS_FIVE]: MOCK_EMPTY_BATTLE_STATS,
  [BattleType.ROYAL_RUMBLE]: MOCK_EMPTY_BATTLE_STATS,
};

export const MOCK_WINNING_BATTLE_STATS = {
  wins: 2,
  losses: 0,
  total: 2,
  winRate: 100,
};

export const MOCK_MIXED_BATTLE_STATS = {
  wins: 2,
  losses: 1,
  total: 3,
  winRate: 67,
};

export const MOCK_LOSING_BATTLE_STATS = {
  wins: 0,
  losses: 1,
  total: 1,
  winRate: 0,
};

export const MOCK_ONE_VS_ONE_WINNING_STATS = {
  wins: 2,
  losses: 0,
  total: 2,
  winRate: 100,
};

export const MOCK_TWO_VS_TWO_LOSING_STATS = {
  wins: 0,
  losses: 1,
  total: 1,
  winRate: 0,
};

export const MOCK_LEAGUE_STATS = {
  leagueId: MOCK_IDS.LEAGUE_ID,
  leagueName: 'Test League',
  stats: {
    [BattleType.ONE_VS_ONE]: MOCK_ONE_VS_ONE_WINNING_STATS,
    [BattleType.TWO_VS_TWO]: MOCK_TWO_VS_TWO_LOSING_STATS,
    [BattleType.THREE_VS_THREE]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.FIVE_VS_FIVE]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.ROYAL_RUMBLE]: MOCK_EMPTY_BATTLE_STATS,
  },
};

export const MOCK_LEAGUE_STATS_WINNING_ONLY = {
  leagueId: MOCK_IDS.LEAGUE_ID,
  leagueName: 'Test League',
  stats: {
    [BattleType.ONE_VS_ONE]: MOCK_ONE_VS_ONE_WINNING_STATS,
    [BattleType.TWO_VS_TWO]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.THREE_VS_THREE]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.FIVE_VS_FIVE]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.ROYAL_RUMBLE]: MOCK_EMPTY_BATTLE_STATS,
  },
};

export const MOCK_EMCEE_STATS = {
  overall: MOCK_MIXED_BATTLE_STATS,
  byLeague: [MOCK_LEAGUE_STATS],
  byType: {
    [BattleType.ONE_VS_ONE]: MOCK_ONE_VS_ONE_WINNING_STATS,
    [BattleType.TWO_VS_TWO]: MOCK_TWO_VS_TWO_LOSING_STATS,
    [BattleType.THREE_VS_THREE]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.FIVE_VS_FIVE]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.ROYAL_RUMBLE]: MOCK_EMPTY_BATTLE_STATS,
  },
};

export const MOCK_EMCEE_LEAGUE_STATS = {
  overall: MOCK_WINNING_BATTLE_STATS,
  byType: {
    [BattleType.ONE_VS_ONE]: MOCK_ONE_VS_ONE_WINNING_STATS,
    [BattleType.TWO_VS_TWO]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.THREE_VS_THREE]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.FIVE_VS_FIVE]: MOCK_EMPTY_BATTLE_STATS,
    [BattleType.ROYAL_RUMBLE]: MOCK_EMPTY_BATTLE_STATS,
  },
};

export const MOCK_EMCEE_TYPE_STATS = {
  overall: MOCK_WINNING_BATTLE_STATS,
  byLeague: [MOCK_LEAGUE_STATS_WINNING_ONLY],
};

export const MOCK_EMPTY_EMCEE_STATS = {
  overall: MOCK_EMPTY_BATTLE_STATS,
  byLeague: [],
  byType: MOCK_EMPTY_TYPE_STATS,
};

export const MOCK_EMPTY_EMCEE_LEAGUE_STATS = {
  overall: MOCK_EMPTY_BATTLE_STATS,
  byType: MOCK_EMPTY_TYPE_STATS,
};

export const MOCK_EMPTY_EMCEE_TYPE_STATS = {
  overall: MOCK_EMPTY_BATTLE_STATS,
  byLeague: [],
};
