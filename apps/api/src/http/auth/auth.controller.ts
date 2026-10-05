import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthResponse } from '../../modules/auth/auth.dto';
import {
  LoginUserHttpInput,
  LoginWithGoogleInput,
  RegisterUserInput,
} from '../../modules/auth/auth.input';
import { AuthService } from '../../modules/auth/auth.service';
import { ClientIp } from '../../modules/common/ip';

@Throttle({ default: { ttl: 60000, limit: 10 } })
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('loginWithGoogle')
  async loginUserWithGoogle(
    @Body() input: LoginWithGoogleInput,
    @ClientIp() clientIp: string,
  ): Promise<AuthResponse> {
    const user = await this.authService.loginWithGoogle(
      input.idToken,
      clientIp,
    );

    if (!user) {
      throw new UnauthorizedException(
        'User does not exist. Please sign up first.',
      );
    }

    return this.authService.login(user);
  }

  @Post('signinWithGoogle')
  async signInUserWithGoogle(
    @Body() input: LoginWithGoogleInput,
    @ClientIp() clientIp: string,
  ): Promise<AuthResponse> {
    const user = await this.authService.signInWithGoogle(
      input.idToken,
      clientIp,
    );

    if (!user) {
      throw new BadRequestException('Invalid Google token');
    }

    return this.authService.login(user);
  }

  @Post('login')
  async loginUser(
    @Body() input: LoginUserHttpInput,
    @ClientIp() clientIp: string,
  ): Promise<AuthResponse> {
    const user = await this.authService.loginUser(
      input.emailAddress,
      input.password,
      input.captchaToken,
      clientIp,
    );

    if (!user) {
      throw new UnauthorizedException('Invalid email address or password');
    }

    return this.authService.login(user);
  }

  @Post('register')
  async registerUser(
    @Body() input: RegisterUserInput,
    @ClientIp() clientIp: string,
  ): Promise<AuthResponse> {
    const user = await this.authService.registerUser({
      emailAddress: input.emailAddress,
      firstName: input.firstName,
      lastName: input.lastName,
      password: input.password,
      confirmPassword: input.confirmPassword,
      username: input.username,
      captchaToken: input.captchaToken,
      ipAddress: clientIp,
    });

    return this.authService.login(user);
  }
}
