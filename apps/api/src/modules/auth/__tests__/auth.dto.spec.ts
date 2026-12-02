import { AuthResponse, GoogleAuthPayload } from '../auth.dto';

describe('AuthDTO', () => {
  describe('AuthResponse', () => {
    it('should create an instance with token', () => {
      const authResponse = new AuthResponse();
      authResponse.token = 'test-token-123';

      expect(authResponse).toBeInstanceOf(AuthResponse);
      expect(authResponse.token).toBe('test-token-123');
    });

    it('should allow setting token', () => {
      const authResponse = new AuthResponse();
      authResponse.token = 'another-token';

      expect(authResponse.token).toBe('another-token');
    });
  });

  describe('GoogleAuthPayload', () => {
    it('should create an instance with all fields', () => {
      const googlePayload = new GoogleAuthPayload();
      googlePayload.emailAddress = 'test@example.com';
      googlePayload.firstName = 'John';
      googlePayload.lastName = 'Doe';
      googlePayload.image = 'https://example.com/image.jpg';

      expect(googlePayload).toBeInstanceOf(GoogleAuthPayload);
      expect(googlePayload.emailAddress).toBe('test@example.com');
      expect(googlePayload.firstName).toBe('John');
      expect(googlePayload.lastName).toBe('Doe');
      expect(googlePayload.image).toBe('https://example.com/image.jpg');
    });

    it('should create an instance with only required fields', () => {
      const googlePayload = new GoogleAuthPayload();
      googlePayload.emailAddress = 'test@example.com';

      expect(googlePayload).toBeInstanceOf(GoogleAuthPayload);
      expect(googlePayload.emailAddress).toBe('test@example.com');
      expect(googlePayload.firstName).toBeUndefined();
      expect(googlePayload.lastName).toBeUndefined();
      expect(googlePayload.image).toBeUndefined();
    });

    it('should allow optional fields to be undefined', () => {
      const googlePayload = new GoogleAuthPayload();
      googlePayload.emailAddress = 'test@example.com';
      googlePayload.firstName = undefined;
      googlePayload.lastName = undefined;
      googlePayload.image = undefined;

      expect(googlePayload.emailAddress).toBe('test@example.com');
      expect(googlePayload.firstName).toBeUndefined();
      expect(googlePayload.lastName).toBeUndefined();
      expect(googlePayload.image).toBeUndefined();
    });
  });
});
