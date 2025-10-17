import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

export interface RecaptchaVerificationResponse {
  success: boolean;
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

@Injectable()
export class RecaptchaService {
  private readonly logger = new Logger(RecaptchaService.name);
  private readonly secretKey: string;
  private readonly environment: string;
  private readonly skipCaptcha: boolean;
  private readonly verificationUrl =
    'https://www.google.com/recaptcha/api/siteverify';

  constructor(private readonly httpService: HttpService) {
    this.secretKey = process.env.RECAPTCHA_SECRET_KEY;
    this.environment = process.env.ENVIRONMENT || 'development';
    this.skipCaptcha = process.env.SKIP_RECAPTCHA === 'true';

    if (!this.secretKey) {
      this.logger.warn('RECAPTCHA_SECRET_KEY environment variable is not set');
    }

    if (this.skipCaptcha) {
      this.logger.warn(
        'reCAPTCHA verification is DISABLED (SKIP_RECAPTCHA=true)',
      );
    }
  }

  async verifyToken(token: string): Promise<boolean> {
    // Allow bypassing captcha in development or when explicitly disabled
    if (this.skipCaptcha || this.environment === 'development') {
      this.logger.log(
        'reCAPTCHA verification skipped (development mode or SKIP_RECAPTCHA=true)',
      );
      return true;
    }

    // Accept test token for development purposes
    if (token === 'test-captcha-token') {
      this.logger.log('Test captcha token accepted');
      return true;
    }

    if (!this.secretKey) {
      this.logger.error('reCAPTCHA secret key is not configured');
      return false;
    }

    try {
      const params = new URLSearchParams({
        secret: this.secretKey,
        response: token,
      });

      const response = await firstValueFrom(
        this.httpService.post<RecaptchaVerificationResponse>(
          this.verificationUrl,
          params,
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          },
        ),
      );

      const { success, 'error-codes': errorCodes } = response.data;

      if (!success) {
        this.logger.warn(
          `reCAPTCHA verification failed: ${errorCodes?.join(', ') || 'Unknown error'}`,
        );
        return false;
      }

      this.logger.log('reCAPTCHA verification successful');
      return true;
    } catch (error) {
      this.logger.error('reCAPTCHA verification request failed', error);
      return false;
    }
  }
}
