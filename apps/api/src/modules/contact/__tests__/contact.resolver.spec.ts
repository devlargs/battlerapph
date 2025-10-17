import { Test, TestingModule } from '@nestjs/testing';
import { ContactResolver } from '../contact.resolver';
import { ContactService } from '../contact.service';

describe('ContactResolver', () => {
  let resolver: ContactResolver;
  let contactService: ContactService;

  const mockContactService = {
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactResolver,
        {
          provide: ContactService,
          useValue: mockContactService,
        },
      ],
    }).compile();

    resolver = module.get<ContactResolver>(ContactResolver);
    contactService = module.get<ContactService>(ContactService);
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });

  describe('createContact', () => {
    it('should create contact with IP address', async () => {
      const input = {
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        captchaToken: 'valid-token',
      };
      const ipAddress = '192.168.1.1';

      mockContactService.create.mockResolvedValue({});

      const result = await resolver.createContact(input, ipAddress);

      expect(contactService.create).toHaveBeenCalledWith(input, ipAddress);
      expect(result).toEqual({ success: true });
    });

    it('should create contact with IPv6 address', async () => {
      const input = {
        firstName: 'Jane',
        lastName: 'Smith',
        emailAddress: 'jane.smith@example.com',
        concern: 'Test concern',
        captchaToken: 'valid-token',
      };
      const ipAddress = '2001:db8::1';

      mockContactService.create.mockResolvedValue({});

      const result = await resolver.createContact(input, ipAddress);

      expect(contactService.create).toHaveBeenCalledWith(input, ipAddress);
      expect(result).toEqual({ success: true });
    });

    it('should create contact with compressed IPv6 address', async () => {
      const input = {
        firstName: 'Bob',
        lastName: 'Johnson',
        emailAddress: 'bob.johnson@example.com',
        concern: 'Test concern',
        captchaToken: 'valid-token',
      };
      const ipAddress = '2001:db8:85a3::8a2e:370:7334';

      mockContactService.create.mockResolvedValue({});

      const result = await resolver.createContact(input, ipAddress);

      expect(contactService.create).toHaveBeenCalledWith(input, ipAddress);
      expect(result).toEqual({ success: true });
    });

    it('should handle empty IP address', async () => {
      const input = {
        firstName: 'Alice',
        lastName: 'Brown',
        emailAddress: 'alice.brown@example.com',
        concern: 'Test concern',
        captchaToken: 'valid-token',
      };
      const ipAddress = '';

      mockContactService.create.mockResolvedValue({});

      const result = await resolver.createContact(input, ipAddress);

      expect(contactService.create).toHaveBeenCalledWith(input, ipAddress);
      expect(result).toEqual({ success: true });
    });
  });
});
