import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { User } from '../user/user.model';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
  ) {}
  async validateUser(emailAddress: string, password: string) {
    const user = await this.usersService.getByEmail(emailAddress);
    const passwordsMatch = await bcrypt.compare(password, user.password);

    if (user && passwordsMatch) {
      return user;
    }

    return null;
  }

  async login(user: User) {
    const payload = { email: user.emailAddress, id: user._id };
    return {
      token: this.jwtService.sign(payload),
    };
  }
}
