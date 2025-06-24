export const MOCK_LOCATION = {
  _id: 'location_123',
  name: 'Test Location',
  address: '123 Test Street',
  image: 'https://example.com/location-image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
  imageSource: 'https://example.com/source-image.jpg',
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

export const MOCK_LOCATION_MODEL = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(MOCK_LOCATION),
})) as any;

// Setup static methods
MOCK_LOCATION_MODEL.findOne = jest.fn();
MOCK_LOCATION_MODEL.findById = jest.fn();
MOCK_LOCATION_MODEL.deleteOne = jest.fn();
MOCK_LOCATION_MODEL.findOneAndUpdate = jest.fn();
MOCK_LOCATION_MODEL.countDocuments = jest.fn();

// Default implementations
MOCK_LOCATION_MODEL.findById.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_LOCATION }),
}));

MOCK_LOCATION_MODEL.findOne.mockImplementation(() => ({
  select: () => ({ exec: async () => MOCK_LOCATION }),
}));

MOCK_LOCATION_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
MOCK_LOCATION_MODEL.findOneAndUpdate.mockResolvedValue(MOCK_LOCATION);
MOCK_LOCATION_MODEL.countDocuments.mockResolvedValue(10);
