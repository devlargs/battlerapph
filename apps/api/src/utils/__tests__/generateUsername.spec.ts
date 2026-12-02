import { generateUniqueUsername } from '../generateUsername';

describe('generateUniqueUsername', () => {
  it('should generate a username from email', () => {
    const email = 'john.doe@example.com';
    const username = generateUniqueUsername(email);

    expect(username).toBeDefined();
    expect(username.length).toBeGreaterThan(0);
    expect(username.length).toBeLessThanOrEqual(20);
    expect(username).toMatch(/^[a-z0-9]+$/);
  });

  it('should generate a random username when no email provided', () => {
    const username = generateUniqueUsername();

    expect(username).toBeDefined();
    expect(username.length).toBeGreaterThan(0);
    expect(username.length).toBeLessThanOrEqual(20);
    expect(username).toMatch(/^[a-z0-9]+$/);
  });

  it('should respect maxLength option', () => {
    const username = generateUniqueUsername('test@example.com', {
      maxLength: 10,
    });

    expect(username.length).toBeLessThanOrEqual(10);
  });

  it('should add digits when addDigits is true', () => {
    const username = generateUniqueUsername('test@example.com', {
      addDigits: true,
    });

    expect(username).toMatch(/\d/);
  });

  it('should not add digits when addDigits is false', () => {
    const username = generateUniqueUsername('test@example.com', {
      addDigits: false,
    });

    expect(username).not.toMatch(/\d/);
  });

  it('should handle invalid email gracefully', () => {
    const username = generateUniqueUsername('invalid-email');

    expect(username).toBeDefined();
    expect(username.length).toBeGreaterThan(0);
    expect(username).toMatch(/^[a-z0-9]+$/);
  });

  it('should handle empty email', () => {
    const username = generateUniqueUsername('');

    expect(username).toBeDefined();
    expect(username.length).toBeGreaterThan(0);
    expect(username).toMatch(/^[a-z0-9]+$/);
  });

  it('should generate different usernames for same email', () => {
    const email = 'test@example.com';
    const username1 = generateUniqueUsername(email);
    const username2 = generateUniqueUsername(email);

    // Should be different due to random digits
    expect(username1).not.toBe(username2);
  });

  it('should return fallback username on error', () => {
    // Mock Math.random to throw an error
    const originalRandom = Math.random;
    Math.random = jest.fn(() => {
      throw new Error('Random failed');
    });

    const username = generateUniqueUsername();

    expect(username).toMatch(/^user\d{4}$/);

    // Restore original function
    Math.random = originalRandom;
  });

  it('should ensure minimum length of 3 characters', () => {
    const username = generateUniqueUsername('a@b.com');

    expect(username.length).toBeGreaterThanOrEqual(3);
  });

  it('should handle very short email names', () => {
    const username = generateUniqueUsername('a@example.com');

    expect(username).toBeDefined();
    expect(username.length).toBeGreaterThanOrEqual(3);
    expect(username).toMatch(/^[a-z0-9]+$/);
  });
});
