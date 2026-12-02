export const MOCK_CONFIG_SERVICE = {
  get: jest.fn().mockImplementation((key: string) => {
    switch (key) {
      case 'AWS_S3_BUCKET_NAME':
        return 'test-bucket';
      case 'AWS_S3_BUCKET_URL':
        return 'https://test-bucket.s3.amazonaws.com/test-bucket';
      case 'AWS_CLOUDFRONT_URL':
        return 'https://test-bucket.s3.amazonaws.com/test-bucket';
      default:
        return 'test-value';
    }
  }),
};
