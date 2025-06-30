import { validate } from 'class-validator';
import { IsInstagramUrl } from '../isInstagramUrl.validator';

// Mock the isInstagramUrl function from largs-utils
jest.mock('largs-utils', () => ({
  isInstagramUrl: jest.fn(),
}));

import { isInstagramUrl } from 'largs-utils';

const mockIsInstagramUrl = isInstagramUrl as jest.MockedFunction<
  typeof isInstagramUrl
>;

class TestClass {
  @IsInstagramUrl()
  instagramUrl: string;

  constructor(instagramUrl: string) {
    this.instagramUrl = instagramUrl;
  }
}

class TestClassWithCustomMessage {
  @IsInstagramUrl({ message: 'Custom Instagram URL error message' })
  instagramUrl: string;

  constructor(instagramUrl: string) {
    this.instagramUrl = instagramUrl;
  }
}

describe('IsInstagramUrl validator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('when value is empty', () => {
    it('should pass validation for empty string', async () => {
      const EMPTY_STRING = '';
      const testInstance = new TestClass(EMPTY_STRING);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsInstagramUrl).not.toHaveBeenCalled();
    });

    it('should pass validation for null', async () => {
      const testInstance = new TestClass(null as any);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsInstagramUrl).not.toHaveBeenCalled();
    });

    it('should pass validation for undefined', async () => {
      const testInstance = new TestClass(undefined as any);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsInstagramUrl).not.toHaveBeenCalled();
    });
  });

  describe('when value is provided', () => {
    it('should pass validation when isInstagramUrl returns true', async () => {
      const VALID_INSTAGRAM_URL = 'https://instagram.com/validpage';
      mockIsInstagramUrl.mockReturnValue(true);
      const testInstance = new TestClass(VALID_INSTAGRAM_URL);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsInstagramUrl).toHaveBeenCalledWith(VALID_INSTAGRAM_URL);
      expect(mockIsInstagramUrl).toHaveBeenCalledTimes(1);
    });

    it('should fail validation when isInstagramUrl returns false', async () => {
      const INVALID_INSTAGRAM_URL = 'https://invalid-url.com';
      mockIsInstagramUrl.mockReturnValue(false);
      const testInstance = new TestClass(INVALID_INSTAGRAM_URL);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('instagramUrl');
      expect(errors[0].constraints?.IsInstagramUrlConstraint).toBe(
        'Invalid Instagram URL',
      );
      expect(mockIsInstagramUrl).toHaveBeenCalledWith(INVALID_INSTAGRAM_URL);
      expect(mockIsInstagramUrl).toHaveBeenCalledTimes(1);
    });

    it('should use custom error message when provided', async () => {
      const INVALID_INSTAGRAM_URL = 'https://invalid-url.com';
      const CUSTOM_MESSAGE = 'Custom Instagram URL error message';
      mockIsInstagramUrl.mockReturnValue(false);
      const testInstance = new TestClassWithCustomMessage(
        INVALID_INSTAGRAM_URL,
      );

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('instagramUrl');
      expect(errors[0].constraints?.IsInstagramUrlConstraint).toBe(
        CUSTOM_MESSAGE,
      );
      expect(mockIsInstagramUrl).toHaveBeenCalledWith(INVALID_INSTAGRAM_URL);
    });
  });

  describe('validator constraint behavior', () => {
    it('should call isInstagramUrl with the exact value provided', async () => {
      const TEST_URL = 'https://instagram.com/testpage';
      mockIsInstagramUrl.mockReturnValue(true);
      const testInstance = new TestClass(TEST_URL);

      await validate(testInstance);

      expect(mockIsInstagramUrl).toHaveBeenCalledWith(TEST_URL);
    });

    it('should handle multiple validation calls correctly', async () => {
      const URL_1 = 'https://instagram.com/page1';
      const URL_2 = 'https://instagram.com/page2';
      mockIsInstagramUrl.mockReturnValue(true);

      const testInstance1 = new TestClass(URL_1);
      const testInstance2 = new TestClass(URL_2);

      await validate(testInstance1);
      await validate(testInstance2);

      expect(mockIsInstagramUrl).toHaveBeenCalledWith(URL_1);
      expect(mockIsInstagramUrl).toHaveBeenCalledWith(URL_2);
      expect(mockIsInstagramUrl).toHaveBeenCalledTimes(2);
    });
  });
});
