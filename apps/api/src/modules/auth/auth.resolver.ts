import { Args, Mutation, Resolver } from '@nestjs/graphql';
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
  async loginUserWithGoogle(@Args('input') input: LoginWithGoogleInput) {
    const user = await this.authService.loginWithGoogle(input.idToken);
    if (!user) {
      throw new ValidationError('Invalid Google token');
    }
    return this.authService.login(user);
  }
}
