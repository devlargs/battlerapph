import { Schema as MongooseSchema } from 'mongoose';
import {
  CreateBattleRecordInput,
  UpdateBattleRecordInput,
} from '../../modules/battle-record/battle-record.input';
import { BattleType } from '../../modules/battle/battle.enum';
import {
  BattleFilterInput,
  CreateBattleInput,
  UpdateBattleInput,
} from '../../modules/battle/battle.input';
import {
  CreateEventInput,
  EventFilterInput,
  UpdateEventInput,
} from '../../modules/event/event.input';
import {
  CreateFounderInput,
  FounderFilterInput,
  UpdateFounderInput,
} from '../../modules/founder/founder.input';
import {
  CreateLeagueInput,
  LeagueFilterInput,
  UpdateLeagueInput,
} from '../../modules/league/league.input';
import {
  CreateLocationInput,
  UpdateLocationInput,
} from '../../modules/location/location.input';
import {
  CreateUserInput,
  UpdateUserInput,
} from '../../modules/user/user.input';
import {
  MOCK_BLUR_HASHES,
  MOCK_IDS,
  MOCK_IMAGE_URLS,
  MOCK_LEAGUE_IMAGES,
  MOCK_NAMES,
  MOCK_SOCIAL_URLS,
} from '../constants.mock';

export const MOCK_CREATE_USER_INPUT: CreateUserInput = {
  emailAddress: 'test@example.com',
  password: 'password123',
  confirmPassword: 'password123',
  firstName: 'John',
  lastName: 'Doe',
  username: 'johndoe',
  image: 'https://example.com/image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
  role: 'user',
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_UPDATE_USER_INPUT: UpdateUserInput = {
  emailAddress: 'updated@example.com',
  username: 'updateduser',
  firstName: 'Updated',
  lastName: 'User',
  image: 'https://example.com/updated-image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,updated-blur-hash',
  role: 'user',
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_CREATE_LOCATION_INPUT: CreateLocationInput = {
  name: 'New Test Location',
  address: '789 New Street',
  image: null,
  imageBlurHash: null,
  imageSource: 'https://example.com/source-image.jpg',
  createdBy: null,
  email: 'new@location.com',
  phone: '+1111111111',
  googleEmbedUrl: 'https://maps.google.com/embed?new',
  province: 'Ontario',
};

export const MOCK_UPDATE_LOCATION_INPUT: UpdateLocationInput = {
  name: 'Updated Test Location',
  address: '456 Updated Street',
  image: null,
  imageBlurHash: null,
  imageSource: null,
  updatedBy: null,
  email: 'updated@location.com',
  phone: '+2222222222',
  googleEmbedUrl: 'https://maps.google.com/embed?updated',
  province: 'Quebec',
  region: null,
};

export const MOCK_LOCATION_INPUT_WITH_IMAGE_SOURCE: CreateLocationInput = {
  ...MOCK_CREATE_LOCATION_INPUT,
  imageSource: 'https://example.com/source-image.jpg',
  createdBy: 'user_123',
  province: 'Metro Manila',
};

export const MOCK_LOCATION_UPDATE_WITH_IMAGE_SOURCE: UpdateLocationInput = {
  ...MOCK_UPDATE_LOCATION_INPUT,
  imageSource: 'https://example.com/updated-source.jpg',
  updatedBy: 'user_456',
  province: 'Cebu',
};

export const MOCK_CREATE_CREATOR_INPUT = {
  firstName: MOCK_NAMES.JOHN,
  lastName: MOCK_NAMES.DOE,
  description: 'A talented creator',
  title: ['Artist', 'Designer'],
  image: 'https://example.com/creator-image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,creator-blur-hash',
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_UPDATE_CREATOR_INPUT = {
  firstName: MOCK_NAMES.JANE,
  lastName: MOCK_NAMES.SMITH,
  description: 'An updated creator description',
  title: ['Artist', 'Designer', 'Photographer'],
  image: 'https://example.com/updated-creator-image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,updated-creator-blur-hash',
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_CREATE_LEAGUE_INPUT: CreateLeagueInput = {
  name: MOCK_NAMES.LEAGUE_NAME,
  facebook: MOCK_SOCIAL_URLS.FACEBOOK_TEST,
  instagram: MOCK_SOCIAL_URLS.INSTAGRAM_TEST,
  twitter: MOCK_SOCIAL_URLS.TWITTER_TEST,
  website: MOCK_SOCIAL_URLS.WEBSITE_TEST,
  image: MOCK_LEAGUE_IMAGES.S3_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.LEAGUE_BLUR_HASH,
  imageSource: MOCK_LEAGUE_IMAGES.SOURCE_IMAGE,
  founder: ['fnd123', 'fnd456'],
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_UPDATE_LEAGUE_INPUT: UpdateLeagueInput = {
  name: 'Updated Test League',
  facebook: MOCK_SOCIAL_URLS.FACEBOOK_UPDATED,
  instagram: MOCK_SOCIAL_URLS.INSTAGRAM_UPDATED,
  twitter: MOCK_SOCIAL_URLS.TWITTER_UPDATED,
  website: MOCK_SOCIAL_URLS.WEBSITE_UPDATED,
  image: MOCK_LEAGUE_IMAGES.S3_UPDATED_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.LEAGUE_BLUR_HASH,
  imageSource: MOCK_LEAGUE_IMAGES.UPDATED_SOURCE_IMAGE,
  founder: ['fnd789', 'fnd012'],
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_LEAGUE_FILTER_INPUT: LeagueFilterInput = {
  page: 1,
  limit: 10,
  name: { contains: 'Test' },
  sortBy: 'name',
  sortOrder: 'asc',
};

export const MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE: CreateLeagueInput = {
  ...MOCK_CREATE_LEAGUE_INPUT,
  imageSource: MOCK_LEAGUE_IMAGES.SOURCE_IMAGE,
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE: UpdateLeagueInput = {
  ...MOCK_UPDATE_LEAGUE_INPUT,
  imageSource: MOCK_LEAGUE_IMAGES.UPDATED_SOURCE_IMAGE,
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_CREATE_EVENT_INPUT: CreateEventInput = {
  name: MOCK_NAMES.EVENT_NAME,
  location: MOCK_IDS.LOCATION_ID,
  league: MOCK_IDS.LEAGUE_ID,
  date: new Date(
    '2024-12-25T10:00:00.000Z',
  ) as unknown as MongooseSchema.Types.Date,
  createdBy: MOCK_IDS.USER_ID,
  image: MOCK_IMAGE_URLS.EVENT_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.EVENT_BLUR_HASH,
  imageSource: MOCK_IMAGE_URLS.EVENT_IMAGE_SOURCE,
};

export const MOCK_UPDATE_EVENT_INPUT: UpdateEventInput = {
  name: MOCK_NAMES.EVENT_NAME_2,
  location: MOCK_IDS.LOCATION_ID_2,
  date: new Date(
    '2024-12-26T10:00:00.000Z',
  ) as unknown as MongooseSchema.Types.Date,
  updatedBy: MOCK_IDS.USER_ID_2,
  image: MOCK_IMAGE_URLS.EVENT_IMAGE_2,
  imageBlurHash: MOCK_BLUR_HASHES.EVENT_BLUR_HASH_2,
  imageSource: MOCK_IMAGE_URLS.EVENT_IMAGE_SOURCE_2,
};

export const MOCK_EVENT_FILTER_INPUT: EventFilterInput = {
  page: 1,
  limit: 10,
  name: { contains: 'Test' },
  sortBy: 'name',
  sortOrder: 'asc',
};

export const MOCK_EVENT_INPUT_WITH_IMAGE_SOURCE: CreateEventInput = {
  ...MOCK_CREATE_EVENT_INPUT,
  imageSource: MOCK_IMAGE_URLS.EVENT_IMAGE_SOURCE,
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_EVENT_UPDATE_WITH_IMAGE_SOURCE: UpdateEventInput = {
  ...MOCK_UPDATE_EVENT_INPUT,
  imageSource: MOCK_IMAGE_URLS.EVENT_IMAGE_SOURCE_2,
  updatedBy: MOCK_IDS.USER_ID_2,
};

import {
  CreateEmceeInput,
  EmceeFilterInput,
  UpdateEmceeInput,
} from '../../modules/emcee/emcee.input';

export const MOCK_CREATE_EMCEE_INPUT: CreateEmceeInput = {
  accolades: ['Champion', 'MVP'],
  alias: MOCK_NAMES.EMCEE_ALIAS,
  image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
  firstName: MOCK_NAMES.JOHN,
  lastName: MOCK_NAMES.DOE,
  longDescription: 'A legendary battle rapper with incredible skills',
  otherAliases: ['The Legend', 'MC Master'],
  shortDescription: 'Legendary battle rapper',
  facebook: MOCK_SOCIAL_URLS.FACEBOOK_EMCEE,
  instagram: MOCK_SOCIAL_URLS.INSTAGRAM_EMCEE,
  twitter: MOCK_SOCIAL_URLS.TWITTER_EMCEE,
  youtube: MOCK_SOCIAL_URLS.YOUTUBE_EMCEE,
  spotify: MOCK_SOCIAL_URLS.SPOTIFY_EMCEE,
  hometown: [
    {
      city: 'Manila',
      province: 'Metro Manila',
    },
    {
      city: 'Cebu City',
      province: 'Cebu',
    },
  ],
  createdBy: MOCK_IDS.USER_ID,
  imageSource: MOCK_IMAGE_URLS.EXAMPLE_SOURCE_IMAGE,
};

export const MOCK_UPDATE_EMCEE_INPUT: UpdateEmceeInput = {
  accolades: ['Champion', 'MVP', 'Hall of Famer'],
  alias: MOCK_NAMES.EMCEE_ALIAS_2,
  image: MOCK_IMAGE_URLS.EXAMPLE_NEW_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.UPDATED_BLUR_HASH,
  imageSource: MOCK_IMAGE_URLS.EXAMPLE_UPDATED_SOURCE_IMAGE,
  firstName: MOCK_NAMES.JANE,
  lastName: MOCK_NAMES.SMITH,
  longDescription: 'An updated legendary battle rapper description',
  otherAliases: ['The Legend', 'MC Master', 'Battle King'],
  shortDescription: 'Updated legendary battle rapper',
  facebook: MOCK_SOCIAL_URLS.FACEBOOK_EMCEE_UPDATED,
  instagram: MOCK_SOCIAL_URLS.INSTAGRAM_EMCEE_UPDATED,
  twitter: MOCK_SOCIAL_URLS.TWITTER_EMCEE_UPDATED,
  youtube: MOCK_SOCIAL_URLS.YOUTUBE_EMCEE_UPDATED,
  spotify: MOCK_SOCIAL_URLS.SPOTIFY_EMCEE_UPDATED,
  hometown: [
    {
      city: 'Davao',
      province: 'Davao del Sur',
    },
    {
      province: 'Iloilo',
    },
  ],
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_EMCEE_FILTER_INPUT: EmceeFilterInput = {
  page: 1,
  limit: 10,
  alias: { contains: 'Loonie' },
  sortBy: 'alias',
  sortOrder: 'asc',
};

export const MOCK_EMCEE_INPUT_WITH_IMAGE_SOURCE: CreateEmceeInput = {
  ...MOCK_CREATE_EMCEE_INPUT,
  imageSource: MOCK_IMAGE_URLS.EXAMPLE_SOURCE_IMAGE,
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_EMCEE_UPDATE_WITH_IMAGE_SOURCE: UpdateEmceeInput = {
  ...MOCK_UPDATE_EMCEE_INPUT,
  imageSource: MOCK_IMAGE_URLS.EXAMPLE_UPDATED_SOURCE_IMAGE,
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_CREATE_BATTLE_INPUT: CreateBattleInput = {
  name: MOCK_NAMES.BATTLE_NAME,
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
  image: MOCK_IMAGE_URLS.BATTLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.BATTLE_BLUR_HASH,
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_UPDATE_BATTLE_INPUT: UpdateBattleInput = {
  name: MOCK_NAMES.BATTLE_NAME_2,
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
  youtubeVideoUrls: ['https://www.youtube.com/watch?v=jNQXAC9IVRw'],
  hashtags: ['#battle2', '#rap', '#hiphop'],
  image: MOCK_IMAGE_URLS.BATTLE_IMAGE_2,
  imageBlurHash: MOCK_BLUR_HASHES.BATTLE_BLUR_HASH_2,
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_BATTLE_FILTER_INPUT: BattleFilterInput = {
  page: 1,
  limit: 10,
  name: { contains: 'Battle' },
  sortBy: 'name',
  sortOrder: 'asc',
};

export const MOCK_CREATE_BATTLE_PROMO_INPUT: CreateBattleInput = {
  name: 'Promo Battle',
  type: BattleType.ONE_VS_ONE,
  promo: true,
  event: MOCK_IDS.EVENT_ID,
  emcees: [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2],
  winners: [],
  youtubeVideoUrls: ['https://www.youtube.com/watch?v=promo123'],
  hashtags: ['#promo', '#battle'],
  image: MOCK_IMAGE_URLS.BATTLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.BATTLE_BLUR_HASH,
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_CREATE_BATTLE_RECORD_INPUT: CreateBattleRecordInput = {
  participantId: MOCK_IDS.EMCEE_ID,
  battleId: MOCK_IDS.BATTLE_ID,
  leagueId: MOCK_IDS.LEAGUE_ID,
  battleType: BattleType.ONE_VS_ONE,
  winner: true,
};

export const MOCK_CREATE_BATTLE_RECORD_INPUT_2: CreateBattleRecordInput = {
  participantId: MOCK_IDS.EMCEE_ID_2,
  battleId: MOCK_IDS.BATTLE_ID_2,
  leagueId: MOCK_IDS.LEAGUE_ID_2,
  battleType: BattleType.TWO_VS_TWO,
  winner: false,
};

export const MOCK_CREATE_BATTLE_RECORD_INPUTS: CreateBattleRecordInput[] = [
  MOCK_CREATE_BATTLE_RECORD_INPUT,
  MOCK_CREATE_BATTLE_RECORD_INPUT_2,
];

export const MOCK_UPDATE_BATTLE_RECORD_INPUT: UpdateBattleRecordInput = {
  participantId: MOCK_IDS.EMCEE_ID_2,
  battleId: MOCK_IDS.BATTLE_ID_2,
  leagueId: MOCK_IDS.LEAGUE_ID_2,
  battleType: BattleType.TWO_VS_TWO,
  winner: true,
};

export const MOCK_CREATE_REPPIN_INPUT = {
  name: 'FlipTop',
  image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
  imageSource: MOCK_IMAGE_URLS.EXAMPLE_SOURCE_IMAGE,
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_UPDATE_REPPIN_INPUT = {
  name: 'FlipTop Updated',
  image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
  imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
  imageSource: MOCK_IMAGE_URLS.EXAMPLE_SOURCE_IMAGE,
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_CREATE_TECHNIQUE_INPUT = {
  name: MOCK_NAMES.TECHNIQUE_NAME,
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_UPDATE_TECHNIQUE_INPUT = {
  name: MOCK_NAMES.TECHNIQUE_NAME_2,
  updatedBy: MOCK_IDS.USER_ID_2,
};

export const MOCK_CREATE_FOUNDER_INPUT: CreateFounderInput = {
  alias: MOCK_NAMES.FOUNDER_NAME,
  firstName: MOCK_NAMES.JOHN,
  lastName: MOCK_NAMES.DOE,
  image: MOCK_IMAGE_URLS.FOUNDER_IMAGE,
  imageSource: 'https://example.com/founder-source.jpg',
  imageBlurHash: MOCK_BLUR_HASHES.FOUNDER_BLUR_HASH,
  facebook: MOCK_SOCIAL_URLS.FACEBOOK_FOUNDER,
  instagram: MOCK_SOCIAL_URLS.INSTAGRAM_FOUNDER,
  twitter: MOCK_SOCIAL_URLS.TWITTER_FOUNDER,
  website: MOCK_SOCIAL_URLS.WEBSITE_FOUNDER,
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_UPDATE_FOUNDER_INPUT: UpdateFounderInput = {
  alias: MOCK_NAMES.FOUNDER_NAME_2,
  firstName: MOCK_NAMES.JANE,
  lastName: MOCK_NAMES.SMITH,
  image: MOCK_IMAGE_URLS.FOUNDER_IMAGE,
  imageSource: 'https://example.com/updated-founder-source.jpg',
  imageBlurHash: MOCK_BLUR_HASHES.UPDATED_BLUR_HASH,
  facebook: MOCK_SOCIAL_URLS.FACEBOOK_FOUNDER_UPDATED,
  instagram: MOCK_SOCIAL_URLS.INSTAGRAM_FOUNDER_UPDATED,
  twitter: MOCK_SOCIAL_URLS.TWITTER_FOUNDER_UPDATED,
  website: MOCK_SOCIAL_URLS.WEBSITE_FOUNDER_UPDATED,
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_FOUNDER_FILTER_INPUT: FounderFilterInput = {
  page: 1,
  limit: 10,
  alias: { contains: 'John' },
  sortBy: 'alias',
  sortOrder: 'asc',
};
