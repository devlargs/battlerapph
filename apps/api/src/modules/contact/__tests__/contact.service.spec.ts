import { BadRequestException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Schema as MongooseSchema } from 'mongoose';
import { ResourceNotFoundError } from 'src/types/errors';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { RecaptchaService } from '../../common/recaptcha/recaptcha.service';
import { RoleService } from '../../common/role/role.service';
import { Contact } from '../contact.model';
import { ContactService } from '../contact.service';

// Mock the paginateWithFilters utility
jest.mock('src/utils/paginateWithFilters', () => ({
  paginateWithFilters: jest.fn(),
}));

describe('ContactService', () => {
  let service: ContactService;
  let recaptchaService: RecaptchaService;
  let roleService: RoleService;

  // Create a mock that can be both called as a constructor and has methods
  const mockContactModel: any = jest.fn();
  mockContactModel.findById = jest.fn();
  mockContactModel.findOneAndUpdate = jest.fn();
  mockContactModel.deleteOne = jest.fn();

  const mockRecaptchaService = {
    verifyToken: jest.fn(),
  };

  const mockRoleService = {
    isSuperAdmin: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactService,
        {
          provide: getModelToken(Contact.name),
          useValue: mockContactModel,
        },
        {
          provide: RecaptchaService,
          useValue: mockRecaptchaService,
        },
        {
          provide: RoleService,
          useValue: mockRoleService,
        },
      ],
    }).compile();

    service = module.get<ContactService>(ContactService);
    recaptchaService = module.get<RecaptchaService>(RecaptchaService);
    roleService = module.get<RoleService>(RoleService);

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create contact with IPv4 address', async () => {
      const input = {
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        captchaToken: 'valid-token',
      };
      const ipAddress = '192.168.1.1';

      const mockSave = jest.fn().mockResolvedValue({
        _id: 'contact_123',
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        ipAddress: '192.168.1.1',
      });

      const mockContactInstance = {
        save: mockSave,
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      mockContactModel.mockReturnValue(mockContactInstance);

      const result = await service.create(input, ipAddress);

      expect(recaptchaService.verifyToken).toHaveBeenCalledWith('valid-token');
      expect(mockContactModel).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        ipAddress: '192.168.1.1',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result.ipAddress).toBe('192.168.1.1');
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

      const mockSave = jest.fn().mockResolvedValue({
        _id: 'contact_456',
        firstName: 'Jane',
        lastName: 'Smith',
        emailAddress: 'jane.smith@example.com',
        concern: 'Test concern',
        ipAddress: '2001:db8::1',
      });

      const mockContactInstance = {
        save: mockSave,
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      mockContactModel.mockReturnValue(mockContactInstance);

      const result = await service.create(input, ipAddress);

      expect(recaptchaService.verifyToken).toHaveBeenCalledWith('valid-token');
      expect(mockContactModel).toHaveBeenCalledWith({
        firstName: 'Jane',
        lastName: 'Smith',
        emailAddress: 'jane.smith@example.com',
        concern: 'Test concern',
        ipAddress: '2001:db8::1',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result.ipAddress).toBe('2001:db8::1');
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

      const mockSave = jest.fn().mockResolvedValue({
        _id: 'contact_789',
        firstName: 'Bob',
        lastName: 'Johnson',
        emailAddress: 'bob.johnson@example.com',
        concern: 'Test concern',
        ipAddress: '2001:db8:85a3::8a2e:370:7334',
      });

      const mockContactInstance = {
        save: mockSave,
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      mockContactModel.mockReturnValue(mockContactInstance);

      const result = await service.create(input, ipAddress);

      expect(recaptchaService.verifyToken).toHaveBeenCalledWith('valid-token');
      expect(mockContactModel).toHaveBeenCalledWith({
        firstName: 'Bob',
        lastName: 'Johnson',
        emailAddress: 'bob.johnson@example.com',
        concern: 'Test concern',
        ipAddress: '2001:db8:85a3::8a2e:370:7334',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result.ipAddress).toBe('2001:db8:85a3::8a2e:370:7334');
    });

    it('should create contact without IP address', async () => {
      const input = {
        firstName: 'Alice',
        lastName: 'Brown',
        emailAddress: 'alice.brown@example.com',
        concern: 'Test concern',
        captchaToken: 'valid-token',
      };

      const mockSave = jest.fn().mockResolvedValue({
        _id: 'contact_101',
        firstName: 'Alice',
        lastName: 'Brown',
        emailAddress: 'alice.brown@example.com',
        concern: 'Test concern',
        ipAddress: undefined,
      });

      const mockContactInstance = {
        save: mockSave,
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      mockContactModel.mockReturnValue(mockContactInstance);

      const result = await service.create(input);

      expect(recaptchaService.verifyToken).toHaveBeenCalledWith('valid-token');
      expect(mockContactModel).toHaveBeenCalledWith({
        firstName: 'Alice',
        lastName: 'Brown',
        emailAddress: 'alice.brown@example.com',
        concern: 'Test concern',
        ipAddress: undefined,
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result.ipAddress).toBeUndefined();
    });

    it('should throw error for invalid captcha token', async () => {
      const input = {
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        captchaToken: 'invalid-token',
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(false);

      await expect(service.create(input, '192.168.1.1')).rejects.toThrow(
        BadRequestException,
      );
      expect(recaptchaService.verifyToken).toHaveBeenCalledWith(
        'invalid-token',
      );
    });
  });

  describe('getById', () => {
    it('should get contact by id without select', async () => {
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

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockContact);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      const result = await service.getById(contactId);

      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
      expect(mockSelect).toHaveBeenCalledWith('');
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(mockContact);
    });

    it('should get contact by id with select fields', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const selectFields = ['firstName', 'lastName', 'emailAddress'];
      const mockContact = {
        _id: contactId,
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
      };

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockContact);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      const result = await service.getById(contactId, selectFields);

      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
      expect(mockSelect).toHaveBeenCalledWith(selectFields);
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(mockContact);
    });

    it('should return null when contact not found', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(null);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      const result = await service.getById(contactId);

      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
      expect(result).toBeNull();
    });
  });

  describe('list', () => {
    it('should list contacts without filters', async () => {
      const filters = {};
      const mockConnection = {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 0,
          totalCount: 0,
          currentPage: 1,
        },
      };

      (paginateWithFilters as jest.Mock).mockResolvedValue(mockConnection);

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
      expect(paginateWithFilters).toHaveBeenCalledWith(mockContactModel, {
        customQuery: {},
      });
    });

    it('should list contacts with archived filter set to false', async () => {
      const filters = { archived: false };
      const mockConnection = {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 0,
          totalCount: 0,
          currentPage: 1,
        },
      };

      (paginateWithFilters as jest.Mock).mockResolvedValue(mockConnection);

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
      expect(paginateWithFilters).toHaveBeenCalledWith(mockContactModel, {
        archived: false,
        customQuery: { archived: false },
      });
    });

    it('should list contacts with archived filter set to true', async () => {
      const filters = { archived: true };
      const mockConnection = {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 0,
          totalCount: 0,
          currentPage: 1,
        },
      };

      (paginateWithFilters as jest.Mock).mockResolvedValue(mockConnection);

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
      expect(paginateWithFilters).toHaveBeenCalledWith(mockContactModel, {
        archived: true,
        customQuery: { archived: true },
      });
    });

    it('should list contacts with pagination filters', async () => {
      const filters = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          totalPages: 0,
          totalCount: 0,
          currentPage: 1,
        },
      };

      (paginateWithFilters as jest.Mock).mockResolvedValue(mockConnection);

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
      expect(paginateWithFilters).toHaveBeenCalledWith(mockContactModel, {
        page: 1,
        limit: 10,
        customQuery: {},
      });
    });
  });

  describe('archive', () => {
    it('should archive contact when user is super admin', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const userEmail = 'admin@example.com';
      const mockContact = {
        _id: contactId,
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        archived: false,
      };
      const mockArchivedContact = {
        ...mockContact,
        archived: true,
      };

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockContact);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      mockRoleService.isSuperAdmin.mockResolvedValue(true);
      mockContactModel.findOneAndUpdate.mockResolvedValue(mockArchivedContact);

      const result = await service.archive(contactId, userEmail);

      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
      expect(roleService.isSuperAdmin).toHaveBeenCalledWith(userEmail);
      expect(mockContactModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: contactId },
        { archived: true },
        { new: true },
      );
      expect(result).toEqual(mockArchivedContact);
    });

    it('should throw ResourceNotFoundError when contact does not exist', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const userEmail = 'admin@example.com';

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(null);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      await expect(service.archive(contactId, userEmail)).rejects.toThrow(
        ResourceNotFoundError,
      );
      await expect(service.archive(contactId, userEmail)).rejects.toThrow(
        'Contact not found',
      );
      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
    });

    it('should throw error when user is not super admin', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const userEmail = 'user@example.com';
      const mockContact = {
        _id: contactId,
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
        archived: false,
      };

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockContact);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      mockRoleService.isSuperAdmin.mockResolvedValue(false);

      await expect(service.archive(contactId, userEmail)).rejects.toThrow(
        'You do not have permission to archive this contact',
      );
      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
      expect(roleService.isSuperAdmin).toHaveBeenCalledWith(userEmail);
    });
  });

  describe('delete', () => {
    it('should delete contact when user is super admin', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const userEmail = 'admin@example.com';
      const mockContact = {
        _id: contactId,
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
      };

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockContact);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      mockRoleService.isSuperAdmin.mockResolvedValue(true);
      mockContactModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete(contactId, userEmail);

      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
      expect(roleService.isSuperAdmin).toHaveBeenCalledWith(userEmail);
      expect(mockContactModel.deleteOne).toHaveBeenCalledWith({
        _id: contactId,
      });
      expect(result).toBe(true);
    });

    it('should return false when contact deletion fails', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const userEmail = 'admin@example.com';
      const mockContact = {
        _id: contactId,
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
      };

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockContact);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      mockRoleService.isSuperAdmin.mockResolvedValue(true);
      mockContactModel.deleteOne.mockResolvedValue({ deletedCount: 0 });

      const result = await service.delete(contactId, userEmail);

      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
      expect(roleService.isSuperAdmin).toHaveBeenCalledWith(userEmail);
      expect(mockContactModel.deleteOne).toHaveBeenCalledWith({
        _id: contactId,
      });
      expect(result).toBe(false);
    });

    it('should throw ResourceNotFoundError when contact does not exist', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const userEmail = 'admin@example.com';

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(null);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      await expect(service.delete(contactId, userEmail)).rejects.toThrow(
        ResourceNotFoundError,
      );
      await expect(service.delete(contactId, userEmail)).rejects.toThrow(
        'Contact not found',
      );
      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
    });

    it('should throw error when user is not super admin', async () => {
      const contactId = new MongooseSchema.Types.ObjectId(
        '507f1f77bcf86cd799439011',
      );
      const userEmail = 'user@example.com';
      const mockContact = {
        _id: contactId,
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john.doe@example.com',
        concern: 'Test concern',
      };

      const mockSelect = jest.fn().mockReturnThis();
      const mockExec = jest.fn().mockResolvedValue(mockContact);

      mockContactModel.findById.mockReturnValue({
        select: mockSelect,
        exec: mockExec,
      });

      mockRoleService.isSuperAdmin.mockResolvedValue(false);

      await expect(service.delete(contactId, userEmail)).rejects.toThrow(
        'You do not have permission to delete this contact',
      );
      expect(mockContactModel.findById).toHaveBeenCalledWith(contactId);
      expect(roleService.isSuperAdmin).toHaveBeenCalledWith(userEmail);
    });
  });
});
