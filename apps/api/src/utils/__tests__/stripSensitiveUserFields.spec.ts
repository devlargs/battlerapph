import { stripSensitiveUserFields } from '../stripSensitiveUserFields';

describe('stripSensitiveUserFields', () => {
  it('should remove password fields from nested objects', () => {
    const input = {
      battle: {
        createdBy: {
          _id: 'usr_1',
          emailAddress: 'admin@example.com',
          password: 'secret',
        },
      },
    };

    expect(stripSensitiveUserFields(input)).toEqual({
      battle: {
        createdBy: {
          _id: 'usr_1',
          emailAddress: 'admin@example.com',
        },
      },
    });
  });
});
