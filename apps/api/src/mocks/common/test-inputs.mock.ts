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
import { MOCK_IDS, MOCK_NAMES } from '../constants.mock';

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
  facebook: 'https://facebook.com/testleague',
  instagram: 'https://instagram.com/testleague',
  twitter: 'https://x.com/testleague',
  website: 'https://testleague.com',
  image: 'https://test-bucket.s3.amazonaws.com/league-image.jpg',
  imageBlurHash: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
  imageSource: 'https://example.com/source-image.jpg',
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_UPDATE_LEAGUE_INPUT: UpdateLeagueInput = {
  name: 'Updated Test League',
  facebook: 'https://facebook.com/updatedleague',
  instagram: 'https://instagram.com/updatedleague',
  twitter: 'https://x.com/updatedleague',
  website: 'https://updatedleague.com',
  image: 'https://test-bucket.s3.amazonaws.com/updated-league-image.jpg',
  imageBlurHash: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
  imageSource: 'https://example.com/updated-source-image.jpg',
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
  imageSource: 'https://example.com/source-image.jpg',
  createdBy: MOCK_IDS.USER_ID,
};

export const MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE: UpdateLeagueInput = {
  ...MOCK_UPDATE_LEAGUE_INPUT,
  imageSource: 'https://example.com/updated-source.jpg',
  updatedBy: MOCK_IDS.USER_ID,
};
