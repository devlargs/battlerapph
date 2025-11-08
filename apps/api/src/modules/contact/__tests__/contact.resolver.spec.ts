import { Test, TestingModule } from '@nestjs/testing';
import { Schema as MongooseSchema } from 'mongoose';
import { ContactResolver } from '../contact.resolver';
import { ContactService } from '../contact.service';

describe('ContactResolver', () => {
  let resolver: ContactResolver;
  let contactService: ContactService;

  const mockContactService = {
    create: jest.fn(),
    getById: jest.fn(),
    list: jest.fn(),
    archive: jest.fn(),
    delete: jest.fn(),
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

  describe('contact', () => {
    it('should get contact by id', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const mockContact = {
        _id: contactId,
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
      };

      mockContactService.getById.mockResolvedValue(mockContact);

      const result = await resolver.contact(contactId);

      expect(contactService.getById).toHaveBeenCalledWith(contactId);
      expect(result).toEqual(mockContact);
    });
  });

  describe('contacts', () => {
    it('should list all contacts without filters', async () => {
      const mockConnection = {
        edges: [
          {
            node: {
              _id: '507f1f77bcf86cd799439011',
              firstName: 'John',
              lastName: 'Doe',
              emailAddress: 'john.doe@example.com',
              concern: 'Test concern',
            },
            cursor: 'cursor1',
          },
        ],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: 'cursor1',
          endCursor: 'cursor1',
        },
      };

      mockContactService.list.mockResolvedValue(mockConnection);

      const result = await resolver.contacts();

      expect(contactService.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });

    it('should list contacts with filters', async () => {
      const filters = {
        archived: false,
        first: 10,
      };

      const mockConnection = {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: null,
          endCursor: null,
        },
      };

      mockContactService.list.mockResolvedValue(mockConnection);

      const result = await resolver.contacts(filters);

      expect(contactService.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('archiveContact', () => {
    it('should archive contact', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const mockContext: any = {
        req: {
          user: {
            email: 'admin@example.com',
          },
        },
        res: {},
      };
      const mockArchivedContact = {
        _id: contactId,
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        archived: true,
      };

      mockContactService.archive.mockResolvedValue(mockArchivedContact);

      const result = await resolver.archiveContact(contactId, mockContext);

      expect(contactService.archive).toHaveBeenCalledWith(
        contactId,
        'admin@example.com',
      );
      expect(result).toEqual(mockArchivedContact);
    });
  });

  describe('deleteContact', () => {
    it('should delete contact', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const mockContext: any = {
        req: {
          user: {
            email: 'admin@example.com',
          },
        },
        res: {},
      };

      mockContactService.delete.mockResolvedValue(true);

      const result = await resolver.deleteContact(contactId, mockContext);

      expect(contactService.delete).toHaveBeenCalledWith(
        contactId,
        'admin@example.com',
      );
      expect(result).toBe(true);
    });

    it('should return false when contact deletion fails', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const mockContext: any = {
        req: {
          user: {
            email: 'admin@example.com',
          },
        },
        res: {},
      };

      mockContactService.delete.mockResolvedValue(false);

      const result = await resolver.deleteContact(contactId, mockContext);

      expect(contactService.delete).toHaveBeenCalledWith(
        contactId,
        'admin@example.com',
      );
      expect(result).toBe(false);
    });
  });

  describe('createdBy', () => {
    it('should resolve createdBy field', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439012',
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
      };

      const mockContact = {
        _id: '507f1f77bcf86cd799439011',
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        createdBy: mockUser,
        populate: jest.fn().mockResolvedValue({
          createdBy: mockUser,
        }),
      };

      const result = await resolver.createdBy(mockContact as any);

      expect(mockContact.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null when createdBy is not set', async () => {
      const mockContact = {
        _id: '507f1f77bcf86cd799439011',
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        createdBy: null,
        populate: jest.fn().mockResolvedValue({
          createdBy: null,
        }),
      };

      const result = await resolver.createdBy(mockContact as any);

      expect(mockContact.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });

    it('should return null when createdBy is undefined', async () => {
      const mockContact = {
        _id: '507f1f77bcf86cd799439011',
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        createdBy: undefined,
        populate: jest.fn().mockResolvedValue({
          createdBy: undefined,
        }),
      };

      const result = await resolver.createdBy(mockContact as any);

      expect(mockContact.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });
});
