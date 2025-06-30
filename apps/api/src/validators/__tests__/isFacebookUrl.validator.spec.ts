import { validate } from 'class-validator';
import { IsFacebookUrl } from '../isFacebookUrl.validator';

// Mock the isFacebookUrl function from largs-utils
jest.mock('largs-utils', () => ({
  isFacebookUrl: jest.fn(),
}));

import { isFacebookUrl } from 'largs-utils';

const mockIsFacebookUrl = isFacebookUrl as jest.MockedFunction<
  typeof isFacebookUrl
>;

class TestClass {
  @IsFacebookUrl()
  facebookUrl: string;

  constructor(facebookUrl: string) {
    this.facebookUrl = facebookUrl;
  }
}

class TestClassWithCustomMessage {
  @IsFacebookUrl({ message: 'Custom Facebook URL error message' })
  facebookUrl: string;

  constructor(facebookUrl: string) {
    this.facebookUrl = facebookUrl;
  }
}

describe('IsFacebookUrl validator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('when value is empty', () => {
    it('should pass validation for empty string', async () => {
      const EMPTY_STRING = '';
      const testInstance = new TestClass(EMPTY_STRING);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsFacebookUrl).not.toHaveBeenCalled();
    });

    it('should pass validation for null', async () => {
      const testInstance = new TestClass(null as any);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsFacebookUrl).not.toHaveBeenCalled();
    });

    it('should pass validation for undefined', async () => {
      const testInstance = new TestClass(undefined as any);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsFacebookUrl).not.toHaveBeenCalled();
    });
  });

  describe('when value is provided', () => {
    it('should pass validation when isFacebookUrl returns true', async () => {
      const VALID_FACEBOOK_URL = 'https://facebook.com/validpage';
      mockIsFacebookUrl.mockReturnValue(true);
      const testInstance = new TestClass(VALID_FACEBOOK_URL);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsFacebookUrl).toHaveBeenCalledWith(VALID_FACEBOOK_URL);
      expect(mockIsFacebookUrl).toHaveBeenCalledTimes(1);
    });

    it('should fail validation when isFacebookUrl returns false', async () => {
      const INVALID_FACEBOOK_URL = 'https://invalid-url.com';
      mockIsFacebookUrl.mockReturnValue(false);
      const testInstance = new TestClass(INVALID_FACEBOOK_URL);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('facebookUrl');
      expect(errors[0].constraints?.IsFacebookUrlConstraint).toBe(
        'Invalid Facebook URL',
      );
      expect(mockIsFacebookUrl).toHaveBeenCalledWith(INVALID_FACEBOOK_URL);
      expect(mockIsFacebookUrl).toHaveBeenCalledTimes(1);
    });

    it('should use custom error message when provided', async () => {
      const INVALID_FACEBOOK_URL = 'https://invalid-url.com';
      const CUSTOM_MESSAGE = 'Custom Facebook URL error message';
      mockIsFacebookUrl.mockReturnValue(false);
      const testInstance = new TestClassWithCustomMessage(INVALID_FACEBOOK_URL);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('facebookUrl');
      expect(errors[0].constraints?.IsFacebookUrlConstraint).toBe(
        CUSTOM_MESSAGE,
      );
      expect(mockIsFacebookUrl).toHaveBeenCalledWith(INVALID_FACEBOOK_URL);
    });
  });

  describe('validator constraint behavior', () => {
    it('should call isFacebookUrl with the exact value provided', async () => {
      const TEST_URL = 'https://facebook.com/testpage';
      mockIsFacebookUrl.mockReturnValue(true);
      const testInstance = new TestClass(TEST_URL);

      await validate(testInstance);

      expect(mockIsFacebookUrl).toHaveBeenCalledWith(TEST_URL);
    });

    it('should handle multiple validation calls correctly', async () => {
      const URL_1 = 'https://facebook.com/page1';
      const URL_2 = 'https://facebook.com/page2';
      mockIsFacebookUrl.mockReturnValue(true);

      const testInstance1 = new TestClass(URL_1);
      const testInstance2 = new TestClass(URL_2);

      await validate(testInstance1);
      await validate(testInstance2);

      expect(mockIsFacebookUrl).toHaveBeenCalledWith(URL_1);
      expect(mockIsFacebookUrl).toHaveBeenCalledWith(URL_2);
      expect(mockIsFacebookUrl).toHaveBeenCalledTimes(2);
    });
  });
});
