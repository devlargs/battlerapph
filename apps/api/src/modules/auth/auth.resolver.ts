import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { Throttle } from '@nestjs/throttler';
import { ValidationError } from 'src/types/errors';
import { AuthResponse } from './auth.dto';
import { LoginUserInput } from './auth.input';
import { AuthService } from './auth.service';

@Throttle({ default: { ttl: 60000, limit: 10 } })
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
}
