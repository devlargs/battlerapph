const MOCK_LOCATION_DATA = {
  _id: 'location_123',
  name: 'Test Location',
  address: '123 Test Street',
  image: 'https://example.com/location-image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
  slug: 'test-location',
  email: 'test@location.com',
  phone: '+1234567890',
  googleEmbedUrl: 'https://maps.google.com/embed?test',
  province: 'Ontario',
  region: 'Central',
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: 'user_123',
  updatedBy: null,
};

const MOCK_LOCATION_CONNECTION = {
  edges: [{ node: MOCK_LOCATION_DATA }],
  pageInfo: { hasNextPage: false, hasPreviousPage: false },
  totalCount: 1,
};

export const MOCK_LOCATION_SERVICE = {
  create: jest.fn().mockResolvedValue(MOCK_LOCATION_DATA),
  getById: jest.fn().mockResolvedValue(MOCK_LOCATION_DATA),
  getBySlug: jest.fn().mockResolvedValue(MOCK_LOCATION_DATA),
  list: jest.fn().mockResolvedValue(MOCK_LOCATION_CONNECTION),
  update: jest.fn().mockResolvedValue({
    ...MOCK_LOCATION_DATA,
    name: 'Updated Test Location',
    address: '456 Updated Street',
    image: 'https://example.com/updated-location-image.jpg',
    imageBlurHash: 'data:image/jpeg;base64,updated-blur-hash',
    slug: 'updated-test-location',
    email: 'updated@location.com',
    phone: '+0987654321',
    googleEmbedUrl: 'https://maps.google.com/embed?updated',
    province: 'Quebec',
    region: 'Eastern',
    updatedBy: 'user_456',
  }),
  delete: jest.fn().mockResolvedValue(true),
  countDocuments: jest.fn().mockResolvedValue(10),
};
