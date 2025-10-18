import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_AUTH_SERVICE } from '../../../mocks';
import { MOCK_USER } from '../../../mocks/models/user.model.mock';
import { AuthService } from '../../../modules/auth/auth.service';
import { AuthController } from '../auth.controller';

describe('AuthController', () => {
    let controller: AuthController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                {
                    provide: AuthService,
                    useValue: MOCK_AUTH_SERVICE,
                },
            ],
        }).compile();

        controller = module.get<AuthController>(AuthController);

        jest.clearAllMocks();
    });

    describe('loginUserWithGoogle', () => {
        it('should login user with Google successfully', async () => {
            const input = { idToken: 'valid-google-token' };
            MOCK_AUTH_SERVICE.loginWithGoogle.mockResolvedValue(MOCK_USER);
            MOCK_AUTH_SERVICE.login.mockResolvedValue({
                token: 'mockJwtToken123',
                user: MOCK_USER,
            });

            const result = await controller.loginUserWithGoogle(input);

            expect(MOCK_AUTH_SERVICE.loginWithGoogle).toHaveBeenCalledWith(
                input.idToken,
            );
            expect(MOCK_AUTH_SERVICE.login).toHaveBeenCalledWith(MOCK_USER);
            expect(result).toEqual({
                token: 'mockJwtToken123',
                user: MOCK_USER,
            });
        });

        it('should throw UnauthorizedException when user does not exist', async () => {
            const input = { idToken: 'invalid-google-token' };
            MOCK_AUTH_SERVICE.loginWithGoogle.mockResolvedValue(null);

            await expect(controller.loginUserWithGoogle(input)).rejects.toThrow(
                UnauthorizedException,
            );
            await expect(controller.loginUserWithGoogle(input)).rejects.toThrow(
                'User does not exist. Please sign up first.',
            );
        });
    });

    describe('signInUserWithGoogle', () => {
        it('should sign in user with Google successfully', async () => {
            const input = { idToken: 'valid-google-token' };
            const clientIp = '127.0.0.1';
            MOCK_AUTH_SERVICE.signInWithGoogle.mockResolvedValue(MOCK_USER);
            MOCK_AUTH_SERVICE.login.mockResolvedValue({
                token: 'mockJwtToken123',
                user: MOCK_USER,
            });

            const result = await controller.signInUserWithGoogle(input, clientIp);

            expect(MOCK_AUTH_SERVICE.signInWithGoogle).toHaveBeenCalledWith(
                input.idToken,
                clientIp,
            );
            expect(MOCK_AUTH_SERVICE.login).toHaveBeenCalledWith(MOCK_USER);
            expect(result).toEqual({
                token: 'mockJwtToken123',
                user: MOCK_USER,
            });
        });

        it('should throw BadRequestException when Google token is invalid', async () => {
            const input = { idToken: 'invalid-google-token' };
            const clientIp = '127.0.0.1';
            MOCK_AUTH_SERVICE.signInWithGoogle.mockResolvedValue(null);

            await expect(
                controller.signInUserWithGoogle(input, clientIp),
            ).rejects.toThrow(BadRequestException);
            await expect(
                controller.signInUserWithGoogle(input, clientIp),
            ).rejects.toThrow('Invalid Google token');
        });
    });

    describe('loginUser', () => {
        it('should login user successfully', async () => {
            const input = {
                emailAddress: 'test@example.com',
                password: 'password123',
                captchaToken: 'valid-captcha-token',
            };
            MOCK_AUTH_SERVICE.loginUser.mockResolvedValue(MOCK_USER);
            MOCK_AUTH_SERVICE.login.mockResolvedValue({
                token: 'mockJwtToken123',
                user: MOCK_USER,
            });

            const result = await controller.loginUser(input);

            expect(MOCK_AUTH_SERVICE.loginUser).toHaveBeenCalledWith(
                input.emailAddress,
                input.password,
                input.captchaToken,
            );
            expect(MOCK_AUTH_SERVICE.login).toHaveBeenCalledWith(MOCK_USER);
            expect(result).toEqual({
                token: 'mockJwtToken123',
                user: MOCK_USER,
            });
        });

        it('should throw UnauthorizedException when credentials are invalid', async () => {
            const input = {
                emailAddress: 'test@example.com',
                password: 'wrong-password',
                captchaToken: 'valid-captcha-token',
            };
            MOCK_AUTH_SERVICE.loginUser.mockResolvedValue(null);

            await expect(controller.loginUser(input)).rejects.toThrow(
                UnauthorizedException,
            );
            await expect(controller.loginUser(input)).rejects.toThrow(
                'Invalid email address or password',
            );
        });
    });

    describe('registerUser', () => {
        it('should register user successfully', async () => {
            const input = {
                emailAddress: 'newuser@example.com',
                firstName: 'New',
                lastName: 'User',
                password: 'password123',
                confirmPassword: 'password123',
                username: 'newuser',
                captchaToken: 'valid-captcha-token',
            };
            const clientIp = '127.0.0.1';
            MOCK_AUTH_SERVICE.registerUser.mockResolvedValue(MOCK_USER);
            MOCK_AUTH_SERVICE.login.mockResolvedValue({
                token: 'mockJwtToken123',
                user: MOCK_USER,
            });

            const result = await controller.registerUser(input, clientIp);

            expect(MOCK_AUTH_SERVICE.registerUser).toHaveBeenCalledWith({
                emailAddress: input.emailAddress,
                firstName: input.firstName,
                lastName: input.lastName,
                password: input.password,
                confirmPassword: input.confirmPassword,
                username: input.username,
                captchaToken: input.captchaToken,
                ipAddress: clientIp,
            });
            expect(MOCK_AUTH_SERVICE.login).toHaveBeenCalledWith(MOCK_USER);
            expect(result).toEqual({
                token: 'mockJwtToken123',
                user: MOCK_USER,
            });
        });
    });
});

