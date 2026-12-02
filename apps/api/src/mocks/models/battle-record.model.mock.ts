import { BattleType } from '../../modules/battle/battle.enum';
import { MOCK_IDS } from '../constants.mock';

export const MOCK_BATTLE_RECORD = {
  _id: MOCK_IDS.BATTLE_RECORD_ID,
  participantId: MOCK_IDS.EMCEE_ID,
  battleId: MOCK_IDS.BATTLE_ID,
  leagueId: MOCK_IDS.LEAGUE_ID,
  battleType: BattleType.ONE_VS_ONE,
  winner: true,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  populate: jest.fn().mockReturnThis(),
};

export const MOCK_BATTLE_RECORD_2 = {
  _id: MOCK_IDS.BATTLE_RECORD_ID_2,
  participantId: MOCK_IDS.EMCEE_ID_2,
  battleId: MOCK_IDS.BATTLE_ID_2,
  leagueId: MOCK_IDS.LEAGUE_ID_2,
  battleType: BattleType.TWO_VS_TWO,
  winner: false,
  createdAt: new Date('2024-01-02T00:00:00.000Z'),
  updatedAt: new Date('2024-01-02T00:00:00.000Z'),
  populate: jest.fn().mockReturnThis(),
};

export const MOCK_BATTLE_RECORD_3 = {
  _id: MOCK_IDS.BATTLE_RECORD_ID_3,
  participantId: MOCK_IDS.EMCEE_ID,
  battleId: MOCK_IDS.BATTLE_ID_3,
  leagueId: MOCK_IDS.LEAGUE_ID,
  battleType: BattleType.ONE_VS_ONE,
  winner: true,
  createdAt: new Date('2024-01-03T00:00:00.000Z'),
  updatedAt: new Date('2024-01-03T00:00:00.000Z'),
  populate: jest.fn().mockReturnThis(),
};

export const MOCK_BATTLE_RECORD_MODEL = {
  find: jest.fn().mockReturnValue({
    sort: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue([]),
    }),
    countDocuments: jest.fn().mockResolvedValue(0),
    exec: jest.fn().mockResolvedValue([]),
  }),
  findOne: jest.fn().mockReturnValue({
    session: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    exec: jest.fn().mockResolvedValue(null),
  }),
  findById: jest.fn().mockReturnValue({
    select: jest.fn().mockReturnValue({
      session: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      }),
      exec: jest.fn().mockResolvedValue(null),
    }),
    session: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    exec: jest.fn().mockResolvedValue(null),
  }),
  findByIdAndUpdate: jest.fn().mockReturnValue({
    session: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    exec: jest.fn().mockResolvedValue(null),
  }),
  findByIdAndDelete: jest.fn().mockReturnValue({
    session: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    exec: jest.fn().mockResolvedValue(null),
  }),
  findOneAndUpdate: jest.fn().mockReturnValue({
    session: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    exec: jest.fn().mockResolvedValue(null),
  }),
  findOneAndDelete: jest.fn().mockReturnValue({
    session: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    exec: jest.fn().mockResolvedValue(null),
  }),
  create: jest.fn().mockImplementation((inputs) => {
    if (Array.isArray(inputs)) {
      if (inputs.length === 2) {
        return [MOCK_BATTLE_RECORD, MOCK_BATTLE_RECORD_2];
      }
      return [MOCK_BATTLE_RECORD];
    }
    return [MOCK_BATTLE_RECORD];
  }),
  save: jest.fn().mockResolvedValue(MOCK_BATTLE_RECORD),
  updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
  deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 }),
  deleteMany: jest.fn().mockReturnValue({
    session: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue({ deletedCount: 1 }),
    }),
    exec: jest.fn().mockResolvedValue({ deletedCount: 1 }),
  }),
  aggregate: jest.fn().mockResolvedValue([]),
  countDocuments: jest.fn().mockResolvedValue(0),
  constructor: jest.fn().mockImplementation((data) => ({
    ...data,
    save: jest.fn().mockResolvedValue(data),
  })),
  new: jest.fn(),
  populate: jest.fn().mockReturnThis(),
  exec: jest.fn().mockResolvedValue(null),
  session: jest.fn().mockReturnThis(),
  startSession: jest.fn(),
};
