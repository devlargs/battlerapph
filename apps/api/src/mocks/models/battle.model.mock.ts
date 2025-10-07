import { BattleType, VerseStatus } from '../../modules/battle/battle.enum';
import {
  MOCK_BLUR_HASHES,
  MOCK_IDS,
  MOCK_IMAGE_URLS,
  MOCK_NAMES,
  MOCK_SLUGS,
} from '../constants.mock';

export const MOCK_BATTLE = {
  _id: MOCK_IDS.BATTLE_ID,
  name: MOCK_NAMES.BATTLE_NAME,
  slug: MOCK_SLUGS.BATTLE_SLUG,
  image: MOCK_IMAGE_URLS.BATTLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.BATTLE_BLUR_HASH,
  type: BattleType.ONE_VS_ONE,
  promo: false,
  event: MOCK_IDS.EVENT_ID,
  emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
  winners: [MOCK_IDS.EMCEE_ID],
  youtubeVideoUrls: [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v=oHg5SJYRHA0',
  ],
  hashtags: ['#battle', '#rap', '#hiphop'],
  verse: null,
  status: VerseStatus.EMPTY,
  createdBy: MOCK_IDS.USER_ID,
  updatedBy: null,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  populate: jest.fn().mockReturnThis(),
};

export const MOCK_BATTLE_2 = {
  _id: MOCK_IDS.BATTLE_ID_2,
  name: MOCK_NAMES.BATTLE_NAME_2,
  slug: MOCK_SLUGS.BATTLE_SLUG_2,
  image: MOCK_IMAGE_URLS.BATTLE_IMAGE_2,
  imageBlurHash: MOCK_BLUR_HASHES.BATTLE_BLUR_HASH_2,
  type: BattleType.TWO_VS_TWO,
  promo: false,
  event: MOCK_IDS.EVENT_ID_2,
  emcees: [
    MOCK_IDS.EMCEE_ID,
    MOCK_IDS.EMCEE_ID_2,
    MOCK_IDS.EMCEE_ID_3,
    MOCK_IDS.EMCEE_ID_4,
  ],
  winners: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
  youtubeVideoUrls: ['https://www.youtube.com/watch?v=abc123'],
  hashtags: ['#battle2', '#rap', '#hiphop'],
  verse: 'Sample verse content',
  status: VerseStatus.PUBLISHED,
  createdBy: MOCK_IDS.USER_ID_2,
  updatedBy: MOCK_IDS.USER_ID,
  createdAt: new Date('2024-01-02T00:00:00.000Z'),
  updatedAt: new Date('2024-01-02T00:00:00.000Z'),
  populate: jest.fn().mockReturnThis(),
};

export const MOCK_BATTLE_PROMO = {
  _id: MOCK_IDS.BATTLE_ID_3,
  name: 'Promo Battle',
  slug: 'promo-battle',
  image: MOCK_IMAGE_URLS.BATTLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.BATTLE_BLUR_HASH,
  type: BattleType.ONE_VS_ONE,
  promo: true,
  event: MOCK_IDS.EVENT_ID,
  emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
  winners: [],
  youtubeVideoUrls: ['https://www.youtube.com/watch?v=promo123'],
  hashtags: ['#promo', '#battle'],
  verse: null,
  status: VerseStatus.EMPTY,
  createdBy: MOCK_IDS.USER_ID,
  updatedBy: null,
  createdAt: new Date('2024-01-03T00:00:00.000Z'),
  updatedAt: new Date('2024-01-03T00:00:00.000Z'),
  populate: jest.fn().mockReturnThis(),
};

export const MOCK_BATTLE_MODEL = {
  find: jest.fn().mockReturnValue({
    sort: jest.fn().mockReturnValue({
      skip: jest.fn().mockReturnValue({
        limit: jest.fn().mockReturnValue({
          collation: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue([]),
          }),
        }),
      }),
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
  create: jest.fn().mockResolvedValue(MOCK_BATTLE),
  save: jest.fn().mockResolvedValue(MOCK_BATTLE),
  updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
  deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 }),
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
