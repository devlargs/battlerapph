const MOCK_UPLOAD_RESULT = {
  image: 'https://test-bucket.s3.amazonaws.com/test-image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
};

const MOCK_DELETE_RESULT = {
  success: true,
  message: 'File deleted successfully',
};

const MOCK_TRANSFORM_RESULT = {
  name: 'Updated Location',
  address: 'Updated Address',
  image: 'https://test-bucket.s3.amazonaws.com/updated-image.jpg',
  imageBlurHash: 'data:image/jpeg;base64,updated-blur-hash',
  region: 'Updated Region',
};

export const MOCK_S3_SERVICE = {
  ensureBucketExists: jest.fn().mockResolvedValue(undefined),
  getImageCount: jest.fn().mockResolvedValue(5),
  deleteFile: jest.fn().mockResolvedValue(MOCK_DELETE_RESULT),
  uploadFile: jest.fn().mockResolvedValue(MOCK_UPLOAD_RESULT),
  uploadFileFromUrl: jest.fn().mockResolvedValue(MOCK_UPLOAD_RESULT),
  transformUpdateInput: jest.fn().mockResolvedValue(MOCK_TRANSFORM_RESULT),
  buildPublicUrl: jest.fn((key: string) => key),
};
