import { IsOptional, validate } from 'class-validator';
import { IsValidEmail } from '../isValidEmail.validator';

class TestClass {
  @IsValidEmail()
  email: string;
}

class TestClassOptional {
  @IsOptional()
  @IsValidEmail()
  email: string;
}

class TestClassWithOptions {
  @IsOptional()
  @IsValidEmail({ maxLength: 50, minLength: 5 })
  email: string;
}

class TestClassWithDomainRestrictions {
  @IsValidEmail({
    allowedDomains: ['gmail.com', 'yahoo.com', 'outlook.com'],
  })
  email: string;
}

class TestClassWithBlockedDomains {
  @IsValidEmail({
    blockedDomains: ['tempmail.com', '10minutemail.com'],
  })
  email: string;
}

describe('IsValidEmail Validator', () => {
  describe('Basic email validation', () => {
    it('should pass for valid email addresses', async () => {
      const testCases = [
        'user@example.com',
        'test.email@domain.co.uk',
        'user+tag@example.org',
        'user_name@example-domain.com',
        '123@example.com',
      ];

      for (const email of testCases) {
        const testObj = new TestClass();
        testObj.email = email;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail for invalid email addresses', async () => {
      const testCases = [
        'invalid-email',
        '@example.com',
        'user@',
        'user@.com',
        'user@domain.',
        'user..name@example.com',
        'user@domain..com',
        'user name@example.com',
        'user@domain space.com',
      ];

      for (const email of testCases) {
        const testObj = new TestClass();
        testObj.email = email;

        const errors = await validate(testObj);
        if (errors.length === 0) {
          console.log(`Email "${email}" should have failed but didn't`);
        }
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('email');
      }
    });

    it('should fail for empty strings when not optional', async () => {
      const testObj = new TestClass();
      testObj.email = '';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
    });

    it('should pass for undefined values (handled by @IsOptional)', async () => {
      const testObj = new TestClassOptional();
      testObj.email = undefined as any;

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });

    it('should pass for N/A values', async () => {
      const testCases = ['N/A', 'n/a', 'N/a', 'n/A'];

      for (const email of testCases) {
        const testObj = new TestClass();
        testObj.email = email;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(0);
      }
    });
  });

  describe('Email validation with length constraints', () => {
    it('should pass for emails within length limits', async () => {
      const testObj = new TestClassWithOptions();
      testObj.email = 'user@example.com'; // 16 characters

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });

    it('should fail for emails exceeding max length', async () => {
      const testObj = new TestClassWithOptions();
      testObj.email = 'verylongemailaddressthatexceedslimitabc@example.com'; // 52 characters - exceeds 50 limit

      const errors = await validate(testObj);
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints?.isValidEmail).toContain(
        'no more than 50 characters',
      );
    });

    it('should fail for emails below min length', async () => {
      const testObj = new TestClassWithOptions();
      testObj.email = 'a@b.'; // 4 characters - below 5 character minimum

      const errors = await validate(testObj);
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints?.isValidEmail).toContain(
        'at least 5 characters',
      );
    });
  });

  describe('Email validation with domain restrictions', () => {
    it('should pass for allowed domains', async () => {
      const testCases = [
        'user@gmail.com',
        'user@yahoo.com',
        'user@outlook.com',
      ];

      for (const email of testCases) {
        const testObj = new TestClassWithDomainRestrictions();
        testObj.email = email;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail for non-allowed domains', async () => {
      const testCases = [
        'user@hotmail.com',
        'user@example.com',
        'user@company.org',
      ];

      for (const email of testCases) {
        const testObj = new TestClassWithDomainRestrictions();
        testObj.email = email;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(1);
        expect(errors[0].constraints?.isValidEmail).toContain(
          'allowed domains',
        );
      }
    });

    it('should pass for N/A even with domain restrictions', async () => {
      const testObj = new TestClassWithDomainRestrictions();
      testObj.email = 'N/A';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });
  });

  describe('Email validation with blocked domains', () => {
    it('should pass for non-blocked domains', async () => {
      const testCases = [
        'user@gmail.com',
        'user@example.com',
        'user@company.org',
      ];

      for (const email of testCases) {
        const testObj = new TestClassWithBlockedDomains();
        testObj.email = email;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail for blocked domains', async () => {
      const testCases = ['user@tempmail.com', 'user@10minutemail.com'];

      for (const email of testCases) {
        const testObj = new TestClassWithBlockedDomains();
        testObj.email = email;

        const errors = await validate(testObj);
        expect(errors).toHaveLength(1);
        expect(errors[0].constraints?.isValidEmail).toContain('not allowed');
      }
    });

    it('should pass for N/A even with blocked domains', async () => {
      const testObj = new TestClassWithBlockedDomains();
      testObj.email = 'N/A';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });
  });

  describe('Edge cases', () => {
    it('should fail for undefined and null values when not optional', async () => {
      const testObj = new TestClass();
      testObj.email = undefined as any;

      const errors = await validate(testObj);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
    });

    it('should handle special characters in email', async () => {
      const testObj = new TestClass();
      testObj.email = 'user+tag@example.com';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });

    it('should handle international domain names', async () => {
      const testObj = new TestClass();
      testObj.email = 'user@example.co.uk';

      const errors = await validate(testObj);
      expect(errors).toHaveLength(0);
    });
  });
});
