export const MOCK_UPLOAD_FILE: Express.Multer.File = {
  buffer: Buffer.from('test-image-data'),
  originalname: 'test-image.jpg',
  fieldname: 'image',
  encoding: '7bit',
  mimetype: 'image/jpeg',
  size: 1024,
  stream: null as any,
  destination: null as any,
  filename: null as any,
  path: null as any,
};

export const MOCK_IMAGE_URL = 'https://example.com/image.jpg';

export const MOCK_S3_IMAGE_URL =
  'https://test-bucket.s3.amazonaws.com/test-image.jpg';

export const MOCK_OLD_IMAGE_URL = 'https://example.com/old.jpg';

export const MOCK_NEW_IMAGE_URL = 'https://example.com/new.jpg';

export const MOCK_LOCATION_IMAGE_URL = 'https://example.com/location-image.jpg';
