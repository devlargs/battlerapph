import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_RECAPTCHA_SERVICE, MOCK_USER_SERVICE } from '../../../mocks';
import { MOCK_USER } from '../../../mocks/models/user.model.mock';
import { RecaptchaService } from '../../../modules/common/recaptcha/recaptcha.service';
import { UserService } from '../../../modules/user/user.service';
import { UserController } from '../user.controller';

describe('UserController', () => {
    let controller: UserController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [UserController],
            providers: [
                {
                    provide: UserService,
                    useValue: MOCK_USER_SERVICE,
                },
                {
                    provide: RecaptchaService,
                    useValue: MOCK_RECAPTCHA_SERVICE,
                },
            ],
        }).compile();

        controller = module.get<UserController>(UserController);

        jest.clearAllMocks();
    });

    describe('getUserById', () => {
        it('should return user by id', async () => {
            const userId = 'user_123';
            MOCK_USER_SERVICE.getById.mockResolvedValue(MOCK_USER);

            const result = await controller.getUserById(userId);

            expect(MOCK_USER_SERVICE.getById).toHaveBeenCalledWith(userId, [
                'image',
                'emailAddress',
                'role',
                'username',
                'firstName',
                'lastName',
                '_id',
                'imageBlurHash',
                'signedInVia',
            ]);
            expect(result).toEqual(MOCK_USER);
        });
    });

    describe('updateUserInformation', () => {
        it('should update user information successfully', async () => {
            const userId = 'user_123';
            const updateDto = {
                firstName: 'Jane',
                lastName: 'Smith',
                emailAddress: 'jane@example.com',
                username: 'janesmith',
                captchaToken: 'valid-captcha-token',
            };
            const req = { user: { id: 'user_123' } };
            const image = {
                fieldname: 'image',
                originalname: 'test.jpg',
                encoding: '7bit',
                mimetype: 'image/jpeg',
                buffer: Buffer.from('test'),
                size: 1024,
            } as Express.Multer.File;

            MOCK_RECAPTCHA_SERVICE.verifyToken.mockResolvedValue(true);
            MOCK_USER_SERVICE.updateUserInformation.mockResolvedValue({
                ...MOCK_USER,
                firstName: 'Jane',
                lastName: 'Smith',
                emailAddress: 'jane@example.com',
                username: 'janesmith',
            });

            const result = await controller.updateUserInformation(
                userId,
                updateDto,
                req,
                image,
            );

            expect(MOCK_RECAPTCHA_SERVICE.verifyToken).toHaveBeenCalledWith(
                updateDto.captchaToken,
            );
            expect(MOCK_USER_SERVICE.updateUserInformation).toHaveBeenCalledWith(
                userId,
                {
                    firstName: updateDto.firstName,
                    lastName: updateDto.lastName,
                    emailAddress: updateDto.emailAddress,
                    username: updateDto.username,
                    image,
                },
            );
            expect(result.firstName).toBe('Jane');
            expect(result.lastName).toBe('Smith');
        });

        it('should throw BadRequestException when captcha is invalid', async () => {
            const userId = 'user_123';
            const updateDto = {
                firstName: 'Jane',
                lastName: 'Smith',
                emailAddress: 'jane@example.com',
                username: 'janesmith',
                captchaToken: 'invalid-captcha-token',
            };
            const req = { user: { id: 'user_123' } };

            MOCK_RECAPTCHA_SERVICE.verifyToken.mockResolvedValue(false);

            await expect(
                controller.updateUserInformation(userId, updateDto, req),
            ).rejects.toThrow(BadRequestException);
            await expect(
                controller.updateUserInformation(userId, updateDto, req),
            ).rejects.toThrow('Invalid captcha token');
        });

        it('should throw BadRequestException when user tries to update another user', async () => {
            const userId = 'user_123';
            const updateDto = {
                firstName: 'Jane',
                lastName: 'Smith',
                emailAddress: 'jane@example.com',
                username: 'janesmith',
                captchaToken: 'valid-captcha-token',
            };
            const req = { user: { id: 'user_456' } }; // Different user ID

            MOCK_RECAPTCHA_SERVICE.verifyToken.mockResolvedValue(true);

            await expect(
                controller.updateUserInformation(userId, updateDto, req),
            ).rejects.toThrow(BadRequestException);
            await expect(
                controller.updateUserInformation(userId, updateDto, req),
            ).rejects.toThrow('You can only update your own information');
        });

        it('should update user information without image', async () => {
            const userId = 'user_123';
            const updateDto = {
                firstName: 'Jane',
                lastName: 'Smith',
                emailAddress: 'jane@example.com',
                username: 'janesmith',
                captchaToken: 'valid-captcha-token',
            };
            const req = { user: { id: 'user_123' } };

            MOCK_RECAPTCHA_SERVICE.verifyToken.mockResolvedValue(true);
            MOCK_USER_SERVICE.updateUserInformation.mockResolvedValue({
                ...MOCK_USER,
                firstName: 'Jane',
                lastName: 'Smith',
                emailAddress: 'jane@example.com',
                username: 'janesmith',
            });

            const result = await controller.updateUserInformation(
                userId,
                updateDto,
                req,
            );

            expect(MOCK_USER_SERVICE.updateUserInformation).toHaveBeenCalledWith(
                userId,
                {
                    firstName: updateDto.firstName,
                    lastName: updateDto.lastName,
                    emailAddress: updateDto.emailAddress,
                    username: updateDto.username,
                    image: undefined,
                },
            );
            expect(result.firstName).toBe('Jane');
        });
    });

    describe('changePassword', () => {
        it('should change password successfully', async () => {
            const userId = 'user_123';
            const changePasswordDto = {
                currentPassword: 'oldPassword123',
                newPassword: 'newPassword123',
                captchaToken: 'valid-captcha-token',
            };
            const req = { user: { id: 'user_123' } };

            MOCK_RECAPTCHA_SERVICE.verifyToken.mockResolvedValue(true);
            MOCK_USER_SERVICE.changePassword.mockResolvedValue(undefined);

            const result = await controller.changePassword(
                userId,
                changePasswordDto,
                req,
            );

            expect(MOCK_RECAPTCHA_SERVICE.verifyToken).toHaveBeenCalledWith(
                changePasswordDto.captchaToken,
            );
            expect(MOCK_USER_SERVICE.changePassword).toHaveBeenCalledWith(
                userId,
                changePasswordDto.currentPassword,
                changePasswordDto.newPassword,
            );
            expect(result).toEqual({ success: true });
        });

        it('should throw BadRequestException when captcha is invalid', async () => {
            const userId = 'user_123';
            const changePasswordDto = {
                currentPassword: 'oldPassword123',
                newPassword: 'newPassword123',
                captchaToken: 'invalid-captcha-token',
            };
            const req = { user: { id: 'user_123' } };

            MOCK_RECAPTCHA_SERVICE.verifyToken.mockResolvedValue(false);

            await expect(
                controller.changePassword(userId, changePasswordDto, req),
            ).rejects.toThrow(BadRequestException);
            await expect(
                controller.changePassword(userId, changePasswordDto, req),
            ).rejects.toThrow('Invalid captcha token');
        });

        it('should throw BadRequestException when user tries to change another user password', async () => {
            const userId = 'user_123';
            const changePasswordDto = {
                currentPassword: 'oldPassword123',
                newPassword: 'newPassword123',
                captchaToken: 'valid-captcha-token',
            };
            const req = { user: { id: 'user_456' } }; // Different user ID

            MOCK_RECAPTCHA_SERVICE.verifyToken.mockResolvedValue(true);

            await expect(
                controller.changePassword(userId, changePasswordDto, req),
            ).rejects.toThrow(BadRequestException);
            await expect(
                controller.changePassword(userId, changePasswordDto, req),
            ).rejects.toThrow('You can only change your own password');
        });
    });
});

