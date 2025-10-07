import { validate } from 'class-validator';
import { CreateLocationInput } from '../../modules/location/location.input';

describe('Location Input Validation with N/A Support', () => {
  it('should accept N/A for email and phone fields', async () => {
    const locationData = {
      name: 'Lulu Location',
      address: '80 Upper Kalaklan',
      imageSource:
        'https://upload.wikimedia.org/wikipedia/en/0/06/FlipTop_Logo.jpg',
      phone: 'N/A',
      email: 'N/A',
      googleEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4163.5224740405665!2d121.01460619999999!3d14.552394599999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397c90c5d8cb28b%3A0x54ea812dd8365485!2sTIU%20Theater!5e1!3m2!1sen!2sph!4v1747959066429!5m2!1sen!2sph',
      province: 'Agusan del Norte',
    };

    const testObj = new CreateLocationInput();
    Object.assign(testObj, locationData);

    const errors = await validate(testObj);

    // Should have no validation errors
    expect(errors).toHaveLength(0);
  });

  it('should accept valid email and phone instead of N/A', async () => {
    const locationData = {
      name: 'Lulu Location',
      address: '80 Upper Kalaklan',
      imageSource:
        'https://upload.wikimedia.org/wikipedia/en/0/06/FlipTop_Logo.jpg',
      phone: '1234567890',
      email: 'contact@example.com',
      googleEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4163.5224740405665!2d121.01460619999999!3d14.552394599999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397c90c5d8cb28b%3A0x54ea812dd8365485!2sTIU%20Theater!5e1!3m2!1sen!2sph!4v1747959066429!5m2!1sen!2sph',
      province: 'Agusan del Norte',
    };

    const testObj = new CreateLocationInput();
    Object.assign(testObj, locationData);

    const errors = await validate(testObj);

    // Should have no validation errors
    expect(errors).toHaveLength(0);
  });

  it('should reject invalid email format', async () => {
    const locationData = {
      name: 'Lulu Location',
      address: '80 Upper Kalaklan',
      imageSource:
        'https://upload.wikimedia.org/wikipedia/en/0/06/FlipTop_Logo.jpg',
      phone: 'N/A',
      email: 'invalid-email-format',
      googleEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4163.5224740405665!2d121.01460619999999!3d14.552394599999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397c90c5d8cb28b%3A0x54ea812dd8365485!2sTIU%20Theater!5e1!3m2!1sen!2sph!4v1747959066429!5m2!1sen!2sph',
      province: 'Agusan del Norte',
    };

    const testObj = new CreateLocationInput();
    Object.assign(testObj, locationData);

    const errors = await validate(testObj);

    // Should have validation error for invalid email
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('email');
  });

  it('should reject phone numbers that are too short (but not N/A)', async () => {
    const locationData = {
      name: 'Lulu Location',
      address: '80 Upper Kalaklan',
      imageSource:
        'https://upload.wikimedia.org/wikipedia/en/0/06/FlipTop_Logo.jpg',
      phone: '123', // Too short
      email: 'N/A',
      googleEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4163.5224740405665!2d121.01460619999999!3d14.552394599999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397c90c5d8cb28b%3A0x54ea812dd8365485!2sTIU%20Theater!5e1!3m2!1sen!2sph!4v1747959066429!5m2!1sen!2sph',
      province: 'Agusan del Norte',
    };

    const testObj = new CreateLocationInput();
    Object.assign(testObj, locationData);

    const errors = await validate(testObj);

    // Should have validation error for phone that's too short
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('phone');
  });
});
