import { Body, Controller, Headers, Ip, Post } from '@nestjs/common';
import { AuthResponse } from '../../modules/auth/auth.dto';
import { LoginWithGoogleInput } from '../../modules/auth/auth.input';
import { AuthService } from '../../modules/auth/auth.service';
import { ValidationError } from '../../types/errors';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('google')
  async loginUserWithGoogle(
    @Body() input: LoginWithGoogleInput,
    @Headers() headers: Record<string, string>,
    @Ip() ipAddress: string,
  ): Promise<AuthResponse> {
    const clientIp =
      ipAddress ||
      headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      headers['x-real-ip'];

    const user = await this.authService.loginWithGoogle(
      input.idToken,
      clientIp,
    );

    if (!user) {
      throw new ValidationError('Invalid Google token');
    }

    return this.authService.login(user);
  }
}
