import { validate } from 'class-validator';
import { IsXUrl } from '../isXUrl.validator';

// Mock the isTwitterUrl function from largs-utils
jest.mock('largs-utils', () => ({
  isTwitterUrl: jest.fn(),
}));

import { isTwitterUrl } from 'largs-utils';

const mockIsTwitterUrl = isTwitterUrl as jest.MockedFunction<
  typeof isTwitterUrl
>;

class TestClass {
  @IsXUrl()
  xUrl: string;

  constructor(xUrl: string) {
    this.xUrl = xUrl;
  }
}

class TestClassWithCustomMessage {
  @IsXUrl({ message: 'Custom X (Twitter) URL error message' })
  xUrl: string;

  constructor(xUrl: string) {
    this.xUrl = xUrl;
  }
}

describe('IsXUrl validator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('when value is empty', () => {
    it('should pass validation for empty string', async () => {
      const EMPTY_STRING = '';
      const testInstance = new TestClass(EMPTY_STRING);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsTwitterUrl).not.toHaveBeenCalled();
    });

    it('should pass validation for null', async () => {
      const testInstance = new TestClass(null as any);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsTwitterUrl).not.toHaveBeenCalled();
    });

    it('should pass validation for undefined', async () => {
      const testInstance = new TestClass(undefined as any);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsTwitterUrl).not.toHaveBeenCalled();
    });
  });

  describe('when value is provided', () => {
    it('should pass validation when isTwitterUrl returns true', async () => {
      const VALID_X_URL = 'https://twitter.com/validpage';
      mockIsTwitterUrl.mockReturnValue(true);
      const testInstance = new TestClass(VALID_X_URL);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(0);
      expect(mockIsTwitterUrl).toHaveBeenCalledWith(VALID_X_URL);
      expect(mockIsTwitterUrl).toHaveBeenCalledTimes(1);
    });

    it('should fail validation when isTwitterUrl returns false', async () => {
      const INVALID_X_URL = 'https://invalid-url.com';
      mockIsTwitterUrl.mockReturnValue(false);
      const testInstance = new TestClass(INVALID_X_URL);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('xUrl');
      expect(errors[0].constraints?.IsXUrlConstraint).toBe(
        'Invalid X (Twitter) URL',
      );
      expect(mockIsTwitterUrl).toHaveBeenCalledWith(INVALID_X_URL);
      expect(mockIsTwitterUrl).toHaveBeenCalledTimes(1);
    });

    it('should use custom error message when provided', async () => {
      const INVALID_X_URL = 'https://invalid-url.com';
      const CUSTOM_MESSAGE = 'Custom X (Twitter) URL error message';
      mockIsTwitterUrl.mockReturnValue(false);
      const testInstance = new TestClassWithCustomMessage(INVALID_X_URL);

      const errors = await validate(testInstance);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('xUrl');
      expect(errors[0].constraints?.IsXUrlConstraint).toBe(CUSTOM_MESSAGE);
      expect(mockIsTwitterUrl).toHaveBeenCalledWith(INVALID_X_URL);
    });
  });

  describe('validator constraint behavior', () => {
    it('should call isTwitterUrl with the exact value provided', async () => {
      const TEST_URL = 'https://twitter.com/testpage';
      mockIsTwitterUrl.mockReturnValue(true);
      const testInstance = new TestClass(TEST_URL);

      await validate(testInstance);

      expect(mockIsTwitterUrl).toHaveBeenCalledWith(TEST_URL);
    });

    it('should handle multiple validation calls correctly', async () => {
      const URL_1 = 'https://twitter.com/page1';
      const URL_2 = 'https://twitter.com/page2';
      mockIsTwitterUrl.mockReturnValue(true);

      const testInstance1 = new TestClass(URL_1);
      const testInstance2 = new TestClass(URL_2);

      await validate(testInstance1);
      await validate(testInstance2);

      expect(mockIsTwitterUrl).toHaveBeenCalledWith(URL_1);
      expect(mockIsTwitterUrl).toHaveBeenCalledWith(URL_2);
      expect(mockIsTwitterUrl).toHaveBeenCalledTimes(2);
    });
  });
});
