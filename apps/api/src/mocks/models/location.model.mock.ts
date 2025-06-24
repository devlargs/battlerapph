export const mockLocation = {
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

export const MockLocationModel = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(mockLocation),
})) as any;

MockLocationModel.findOne = jest.fn();
MockLocationModel.findById = jest.fn();
MockLocationModel.deleteOne = jest.fn();
MockLocationModel.findOneAndUpdate = jest.fn();
MockLocationModel.countDocuments = jest.fn();

MockLocationModel.findById.mockImplementation(() => ({
  select: () => ({ exec: async () => mockLocation }),
}));

MockLocationModel.findOne.mockImplementation(() => ({
  select: () => ({ exec: async () => mockLocation }),
}));

MockLocationModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

MockLocationModel.findOneAndUpdate.mockResolvedValue(mockLocation);

MockLocationModel.countDocuments.mockResolvedValue(10);
