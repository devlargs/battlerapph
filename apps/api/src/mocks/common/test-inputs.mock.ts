import {
  CreateLocationInput,
  UpdateLocationInput,
} from '../../modules/location/location.input';
import {
  CreateUserInput,
  UpdateUserInput,
} from '../../modules/user/user.input';

export const MOCK_CREATE_USER_INPUT: CreateUserInput = {
  emailAddress: 'new@example.com',
  password: 'password123',
  confirmPassword: 'password123',
  firstName: 'Jane',
  lastName: 'Smith',
  role: 'user',
  username: 'janesmith',
  image: null,
  imageBlurHash: null,
  createdBy: null,
};

export const MOCK_UPDATE_USER_INPUT: UpdateUserInput = {
  firstName: 'Updated',
  lastName: 'Name',
  emailAddress: 'updated@example.com',
  username: 'updateduser',
  image: null,
  imageBlurHash: null,
  updatedBy: null,
  role: 'user',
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
