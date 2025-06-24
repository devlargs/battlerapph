export const mockS3Service = {
  ensureBucketExists: jest.fn().mockResolvedValue(undefined),
  getImageCount: jest.fn().mockResolvedValue(5),
  deleteFile: jest.fn().mockResolvedValue({
    success: true,
    message: 'File deleted successfully',
  }),
  uploadFile: jest.fn().mockResolvedValue({
    image: 'https://test-bucket.s3.amazonaws.com/test-image.jpg',
    imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
  }),
  uploadFileFromUrl: jest.fn().mockResolvedValue({
    image: 'https://test-bucket.s3.amazonaws.com/test-image.jpg',
    imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
  }),
  transformUpdateInput: jest.fn().mockResolvedValue({
    name: 'Updated Location',
    address: 'Updated Address',
    image: 'https://test-bucket.s3.amazonaws.com/updated-image.jpg',
    imageBlurHash: 'data:image/jpeg;base64,updated-blur-hash',
    region: 'Updated Region',
  }),
};
