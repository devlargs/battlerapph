import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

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
  private readonly verificationUrl =
    'https://www.google.com/recaptcha/api/siteverify';

  constructor() {
    this.secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (!this.secretKey) {
      this.logger.warn('RECAPTCHA_SECRET_KEY environment variable is not set');
    }
  }

  async verifyToken(token: string): Promise<boolean> {
    if (!this.secretKey) {
      this.logger.error('reCAPTCHA secret key is not configured');
      return false;
    }

    try {
      const params = new URLSearchParams({
        secret: this.secretKey,
        response: token,
      });

      const response = await axios.post<RecaptchaVerificationResponse>(
        this.verificationUrl,
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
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
