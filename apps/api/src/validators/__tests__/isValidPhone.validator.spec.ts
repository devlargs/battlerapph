import { IsOptional, validate } from 'class-validator';
import { IsValidPhone } from '../isValidPhone.validator';

class TestClass {
  @IsValidPhone()
  phone: string;
}

class TestClassOptional {
  @IsOptional()
  @IsValidPhone()
  phone: string;
}

class TestClassWithOptions {
  @IsOptional()
  @IsValidPhone({ maxLength: 15, minLength: 10 })
  phone: string;
}

class TestClassWithCountryOptions {
  @IsOptional()
  @IsValidPhone({ allowedCountries: ['US', 'CA'] })
  phone: string;
}

class TestClassWithPHCountry {
  @IsOptional()
  @IsValidPhone({ allowedCountries: ['PH'] })
  phone: string;
}

describe('IsValidPhone Validator', () => {
  describe('Basic phone validation', () => {
    it('should pass for valid phone numbers', async () => {
      const testCases = [
        '1234567890',
        '+1234567890',
        '(123) 456-7890',
        '123-456-7890',
        '+1-123-456-7890',
      ];

      for (const phone of testCases) {
        const testObj = new TestClass();
        testObj.phone = phone;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail for invalid phone numbers', async () => {
      const testCases = [
        '123', // Too short
        '123456789', // Too short
        'abc1234567', // Contains letters
        '123-456', // Too short
      ];

      for (const phone of testCases) {
        const testObj = new TestClass();
        testObj.phone = phone;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('phone');
      }
    });

    it('should fail for empty strings when not optional', async () => {
      const testObj = new TestClass();
      testObj.phone = '';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('phone');
    });

    it('should pass for undefined values (handled by @IsOptional)', async () => {
      const testObj = new TestClassOptional();
      testObj.phone = undefined as any;

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });

    it('should pass for N/A values', async () => {
      const testCases = ['N/A', 'n/a', 'N/a', 'n/A'];

      for (const phone of testCases) {
        const testObj = new TestClass();
        testObj.phone = phone;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(0);
      }
    });
  });

  describe('Phone validation with length constraints', () => {
    it('should pass for phones within length limits', async () => {
      const testObj = new TestClassWithOptions();
      testObj.phone = '1234567890'; // 10 characters

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });

    it('should fail for phones exceeding max length', async () => {
      const testObj = new TestClassWithOptions();
      testObj.phone = '1234567890123456'; // 16 characters

      const errors = await validate(testObj);
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints?.isValidPhone).toContain(
        'no more than 15 characters',
      );
    });

    it('should fail for phones below min length', async () => {
      const testObj = new TestClassWithOptions();
      testObj.phone = '123456789'; // 9 characters

      const errors = await validate(testObj);
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints?.isValidPhone).toContain(
        'at least 10 characters',
      );
    });

    it('should pass for N/A even with length constraints', async () => {
      const testObj = new TestClassWithOptions();
      testObj.phone = 'N/A';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });
  });

  describe('Edge cases', () => {
    it('should fail for undefined and null values when not optional', async () => {
      const testObj = new TestClass();
      testObj.phone = undefined as any;

      const errors = await validate(testObj);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('phone');
    });

    it('should handle special characters in phone', async () => {
      const testObj = new TestClass();
      testObj.phone = '+1 (555) 123-4567';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });

    it('should handle international phone numbers', async () => {
      const testObj = new TestClass();
      testObj.phone = '+44 20 7946 0958';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });
  });

  describe('Country code validation', () => {
    describe('US and CA phone numbers', () => {
      it('should pass for valid US phone numbers with country code', async () => {
        const testCases = [
          '+1 555 123 4567',
          '+1-555-123-4567',
          '+1 (555) 123-4567',
          '1 555 123 4567',
        ];

        for (const phone of testCases) {
          const testObj = new TestClassWithCountryOptions();
          testObj.phone = phone;

          const errors = await validate(testObj);
          expect(errors).toHaveLength(0);
        }
      });

      it('should pass for valid CA phone numbers with country code', async () => {
        const testCases = [
          '+1 416 123 4567',
          '+1-416-123-4567',
          '+1 (416) 123-4567',
        ];

        for (const phone of testCases) {
          const testObj = new TestClassWithCountryOptions();
          testObj.phone = phone;

          const errors = await validate(testObj);
          expect(errors).toHaveLength(0);
        }
      });

      it('should fail for non-US/CA phone numbers when restricted', async () => {
        const testCases = [
          '+44 20 7946 0958', // UK
          '+63 917 123 4567', // Philippines
          '+81 90 1234 5678', // Japan
        ];

        for (const phone of testCases) {
          const testObj = new TestClassWithCountryOptions();
          testObj.phone = phone;

          const errors = await validate(testObj);
          expect(errors.length).toBeGreaterThan(0);
          expect(errors[0].constraints?.isValidPhone).toContain(
            'allowed countries',
          );
        }
      });
    });

    describe('Philippines phone numbers', () => {
      it('should pass for valid PH phone numbers with country code', async () => {
        const testCases = [
          '+63 917 123 4567',
          '+63-917-123-4567',
          '+63 (917) 123-4567',
          '63 917 123 4567',
        ];

        for (const phone of testCases) {
          const testObj = new TestClassWithPHCountry();
          testObj.phone = phone;

          const errors = await validate(testObj);
          expect(errors).toHaveLength(0);
        }
      });

      it('should fail for non-PH phone numbers when restricted', async () => {
        const testCases = [
          '+1 555 123 4567', // US
          '+44 20 7946 0958', // UK
        ];

        for (const phone of testCases) {
          const testObj = new TestClassWithPHCountry();
          testObj.phone = phone;

          const errors = await validate(testObj);
          expect(errors.length).toBeGreaterThan(0);
        }
      });
    });

    describe('Default message handling for country restrictions', () => {
      it('should return appropriate message when country not allowed', async () => {
        const testObj = new TestClassWithCountryOptions();
        testObj.phone = '+63 917 123 4567'; // PH number

        const errors = await validate(testObj);
        expect(errors).toHaveLength(1);
        expect(errors[0].constraints?.isValidPhone).toBe(
          'Phone number must be from one of the allowed countries',
        );
      });
    });

    describe('Edge cases with country codes', () => {
      it('should handle phone numbers without country code when countries specified', async () => {
        const testObj = new TestClassWithCountryOptions();
        testObj.phone = '555 123 4567';

        const errors = await validate(testObj);
        // Should fail because it doesn't have the country code
        expect(errors.length).toBeGreaterThan(0);
      });

      it('should handle malformed country codes', async () => {
        const testCases = [
          '+999 123 4567890', // Invalid country code
          '+ 1 555 123 4567', // Space after +
        ];

        for (const phone of testCases) {
          const testObj = new TestClassWithCountryOptions();
          testObj.phone = phone;

          const errors = await validate(testObj);
          // These should fail
          expect(errors.length).toBeGreaterThan(0);
        }
      });
    });
  });
});
