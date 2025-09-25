import { Ip } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { GraphQLContext } from 'src/types/context';
import { ValidationError } from 'src/types/errors';
import { AuthResponse } from './auth.dto';
import { LoginUserInput, LoginWithGoogleInput } from './auth.input';
import { AuthService } from './auth.service';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthResponse)
  async loginUser(@Args('input') input: LoginUserInput) {
    const user = await this.authService.validateUser(
      input.emailAddress,
      input.password,
    );
    if (!user) {
      throw new ValidationError('Invalid credentials');
    }
    return this.authService.login(user);
  }

  @Mutation(() => AuthResponse)
  async loginUserWithGoogle(
    @Args('input') input: LoginWithGoogleInput,
    @Context() context: GraphQLContext,
    @Ip() ipAddress: string,
  ) {
    const clientIp =
      ipAddress ||
      context.req?.ip ||
      context.req?.connection?.remoteAddress ||
      context.req?.socket?.remoteAddress ||
      (context.req?.headers?.['x-forwarded-for'] as string)
        ?.split(',')[0]
        ?.trim() ||
      (context.req?.headers?.['x-real-ip'] as string);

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
