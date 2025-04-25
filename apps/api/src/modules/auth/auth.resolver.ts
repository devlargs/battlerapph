import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { AuthResponse } from './auth.dto';
import { LoginUserInput } from './auth.input';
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
      throw new Error('Invalid credentials');
    }
    return this.authService.login(user);
  }
}
