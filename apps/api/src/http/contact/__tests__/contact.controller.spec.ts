import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_CONTACT_SERVICE } from '../../../mocks';
import { ContactService } from '../../../modules/contact/contact.service';
import { ContactController } from '../contact.controller';

describe('ContactController', () => {
    let controller: ContactController;

    const MOCK_CONTACT_DATA = {
        _id: 'contact_123',
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: 'john@example.com',
        concern: 'Test message',
        ipAddress: '127.0.0.1',
        archived: false,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ContactController],
            providers: [
                {
                    provide: ContactService,
                    useValue: MOCK_CONTACT_SERVICE,
                },
            ],
        }).compile();

        controller = module.get<ContactController>(ContactController);

        jest.clearAllMocks();
    });

    describe('createContact', () => {
        it('should create contact successfully', async () => {
            const input = {
                firstName: 'John',
                lastName: 'Doe',
                emailAddress: 'john@example.com',
                concern: 'Test message',
                captchaToken: 'valid-captcha-token',
            };
            const clientIp = '127.0.0.1';
            MOCK_CONTACT_SERVICE.create.mockResolvedValue(MOCK_CONTACT_DATA);

            const result = await controller.createContact(input, clientIp);

            expect(MOCK_CONTACT_SERVICE.create).toHaveBeenCalledWith(input, clientIp);
            expect(result).toEqual({ success: true });
        });

        it('should handle contact creation with different IP', async () => {
            const input = {
                firstName: 'Jane',
                lastName: 'Smith',
                emailAddress: 'jane@example.com',
                concern: 'Another test message',
                captchaToken: 'valid-captcha-token',
            };
            const clientIp = '192.168.1.1';
            const expectedContact = {
                ...MOCK_CONTACT_DATA,
                firstName: 'Jane',
                lastName: 'Smith',
                emailAddress: 'jane@example.com',
                ipAddress: '192.168.1.1',
            };
            MOCK_CONTACT_SERVICE.create.mockResolvedValue(expectedContact);

            const result = await controller.createContact(input, clientIp);

            expect(MOCK_CONTACT_SERVICE.create).toHaveBeenCalledWith(input, clientIp);
            expect(result).toEqual({ success: true });
        });
    });
});

