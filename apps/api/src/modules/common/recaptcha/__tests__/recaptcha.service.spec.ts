import { HttpService } from '@nestjs/axios';
import { Test, TestingModule } from '@nestjs/testing';
import { of, throwError } from 'rxjs';
import { RecaptchaService } from '../recaptcha.service';

describe('RecaptchaService', () => {
    let service: RecaptchaService;
    let httpService: HttpService;

    const originalEnv = process.env;

    beforeEach(async () => {
        jest.resetModules();
        process.env = { ...originalEnv };

        const mockHttpService = {
            post: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                RecaptchaService,
                {
                    provide: HttpService,
                    useValue: mockHttpService,
                },
            ],
        }).compile();

        service = module.get<RecaptchaService>(RecaptchaService);
        httpService = module.get<HttpService>(HttpService);
    });

    afterEach(() => {
        process.env = originalEnv;
    });

    describe('verifyToken', () => {
        it('should return true in development environment', async () => {
            process.env.ENVIRONMENT = 'development';
            service = new RecaptchaService(httpService);

            const result = await service.verifyToken('any-token');

            expect(result).toBe(true);
            expect(httpService.post).not.toHaveBeenCalled();
        });

        it('should return true when SKIP_RECAPTCHA is true', async () => {
            process.env.SKIP_RECAPTCHA = 'true';
            service = new RecaptchaService(httpService);

            const result = await service.verifyToken('any-token');

            expect(result).toBe(true);
            expect(httpService.post).not.toHaveBeenCalled();
        });

        it('should return true for test captcha token', async () => {
            process.env.ENVIRONMENT = 'production';
            process.env.SKIP_RECAPTCHA = 'false';
            process.env.RECAPTCHA_SECRET_KEY = 'test-secret-key';
            service = new RecaptchaService(httpService);

            const result = await service.verifyToken('test-captcha-token');

            expect(result).toBe(true);
            expect(httpService.post).not.toHaveBeenCalled();
        });

        it('should return false when secret key is not configured', async () => {
            process.env.ENVIRONMENT = 'production';
            process.env.SKIP_RECAPTCHA = 'false';
            delete process.env.RECAPTCHA_SECRET_KEY;
            service = new RecaptchaService(httpService);

            const result = await service.verifyToken('valid-token');

            expect(result).toBe(false);
            expect(httpService.post).not.toHaveBeenCalled();
        });

        it('should verify token successfully with Google API', async () => {
            process.env.ENVIRONMENT = 'production';
            process.env.SKIP_RECAPTCHA = 'false';
            process.env.RECAPTCHA_SECRET_KEY = 'test-secret-key';
            service = new RecaptchaService(httpService);

            const mockResponse = {
                data: {
                    success: true,
                    challenge_ts: '2024-01-01T00:00:00Z',
                    hostname: 'localhost',
                },
            };

            (httpService.post as jest.Mock).mockReturnValue(of(mockResponse));

            const result = await service.verifyToken('valid-google-token');

            expect(result).toBe(true);
            expect(httpService.post).toHaveBeenCalledWith(
                'https://www.google.com/recaptcha/api/siteverify',
                expect.any(URLSearchParams),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                },
            );
        });

        it('should return false when Google API returns failure', async () => {
            process.env.ENVIRONMENT = 'production';
            process.env.SKIP_RECAPTCHA = 'false';
            process.env.RECAPTCHA_SECRET_KEY = 'test-secret-key';
            service = new RecaptchaService(httpService);

            const mockResponse = {
                data: {
                    success: false,
                    'error-codes': ['invalid-input-response'],
                },
            };

            (httpService.post as jest.Mock).mockReturnValue(of(mockResponse));

            const result = await service.verifyToken('invalid-token');

            expect(result).toBe(false);
        });

        it('should return false when Google API request fails', async () => {
            process.env.ENVIRONMENT = 'production';
            process.env.SKIP_RECAPTCHA = 'false';
            process.env.RECAPTCHA_SECRET_KEY = 'test-secret-key';
            service = new RecaptchaService(httpService);

            (httpService.post as jest.Mock).mockReturnValue(
                throwError(() => new Error('Network error')),
            );

            const result = await service.verifyToken('any-token');

            expect(result).toBe(false);
        });

        it('should handle Google API response with multiple error codes', async () => {
            process.env.ENVIRONMENT = 'production';
            process.env.SKIP_RECAPTCHA = 'false';
            process.env.RECAPTCHA_SECRET_KEY = 'test-secret-key';
            service = new RecaptchaService(httpService);

            const mockResponse = {
                data: {
                    success: false,
                    'error-codes': [
                        'invalid-input-response',
                        'timeout-or-duplicate',
                        'bad-request',
                    ],
                },
            };

            (httpService.post as jest.Mock).mockReturnValue(of(mockResponse));

            const result = await service.verifyToken('invalid-token');

            expect(result).toBe(false);
        });

        it('should verify token with correct parameters sent to Google API', async () => {
            process.env.ENVIRONMENT = 'production';
            process.env.SKIP_RECAPTCHA = 'false';
            process.env.RECAPTCHA_SECRET_KEY = 'my-secret-key';
            service = new RecaptchaService(httpService);

            const mockResponse = {
                data: {
                    success: true,
                },
            };

            (httpService.post as jest.Mock).mockReturnValue(of(mockResponse));

            const token = 'user-response-token';
            await service.verifyToken(token);

            const callArgs = (httpService.post as jest.Mock).mock.calls[0];
            const params = callArgs[1];

            expect(params.get('secret')).toBe('my-secret-key');
            expect(params.get('response')).toBe(token);
        });
    });
});

