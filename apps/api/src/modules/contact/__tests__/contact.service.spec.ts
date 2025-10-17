import { BadRequestException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { RecaptchaService } from '../../common/recaptcha/recaptcha.service';
import { RoleService } from '../../common/role/role.service';
import { Contact } from '../contact.model';
import { ContactService } from '../contact.service';

describe('ContactService', () => {
  let service: ContactService;
  let recaptchaService: RecaptchaService;

  const mockContactModel = jest.fn();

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
        ...input,
        ipAddress,
      });

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      mockContactModel.mockReturnValue({
        save: mockSave,
      });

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
        ...input,
        ipAddress,
      });

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      mockContactModel.mockReturnValue({
        save: mockSave,
      });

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
        ...input,
        ipAddress,
      });

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      mockContactModel.mockReturnValue({
        save: mockSave,
      });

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
        ...input,
        ipAddress: undefined,
      });

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      mockContactModel.mockReturnValue({
        save: mockSave,
      });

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
});
