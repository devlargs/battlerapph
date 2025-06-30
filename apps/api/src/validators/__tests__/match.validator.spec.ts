import { validate } from 'class-validator';
import { Match } from '../match.validator';

class TestClass {
  password: string;

  @Match('password', { message: 'Passwords do not match' })
  confirmPassword: string;

  constructor(password: string, confirmPassword: string) {
    this.password = password;
    this.confirmPassword = confirmPassword;
  }
}

describe('Match validator', () => {
  it('should pass validation when values match', async () => {
    const PASSWORD = 'testPassword123';
    const testInstance = new TestClass(PASSWORD, PASSWORD);

    const errors = await validate(testInstance);

    expect(errors).toHaveLength(0);
  });

  it('should fail validation when values do not match', async () => {
    const PASSWORD = 'testPassword123';
    const DIFFERENT_PASSWORD = 'differentPassword456';
    const testInstance = new TestClass(PASSWORD, DIFFERENT_PASSWORD);

    const errors = await validate(testInstance);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('confirmPassword');
    expect(errors[0].constraints?.Match).toBe('Passwords do not match');
  });

  it('should pass validation when both values are empty strings', async () => {
    const EMPTY_STRING = '';
    const testInstance = new TestClass(EMPTY_STRING, EMPTY_STRING);

    const errors = await validate(testInstance);

    expect(errors).toHaveLength(0);
  });

  it('should pass validation when both values are null', async () => {
    const testInstance = new TestClass(null as any, null as any);

    const errors = await validate(testInstance);

    expect(errors).toHaveLength(0);
  });

  it('should fail validation when one value is null and other is not', async () => {
    const PASSWORD = 'testPassword123';
    const testInstance = new TestClass(PASSWORD, null as any);

    const errors = await validate(testInstance);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('confirmPassword');
    expect(errors[0].constraints?.Match).toBe('Passwords do not match');
  });

  it('should pass validation when both values are undefined', async () => {
    const testInstance = new TestClass(undefined as any, undefined as any);

    const errors = await validate(testInstance);

    expect(errors).toHaveLength(0);
  });

  it('should use default validation message when none provided', async () => {
    class TestClassWithoutMessage {
      password: string;

      @Match('password')
      confirmPassword: string;

      constructor(password: string, confirmPassword: string) {
        this.password = password;
        this.confirmPassword = confirmPassword;
      }
    }

    const PASSWORD = 'testPassword123';
    const DIFFERENT_PASSWORD = 'differentPassword456';
    const testInstance = new TestClassWithoutMessage(
      PASSWORD,
      DIFFERENT_PASSWORD,
    );

    const errors = await validate(testInstance);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('confirmPassword');
    expect(errors[0].constraints?.Match).toBeDefined();
  });
});
