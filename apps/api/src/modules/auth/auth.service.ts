import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { User } from '../user/user.model';
import { UserService } from '../user/user.service';

export type JwtPayload = {
  email: string;
  id: string;
  role: string;
  username: string;
  name: string;
};

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}
  async validateUser(emailAddress: string, password: string) {
    const user = await this.usersService.getByEmail(emailAddress);

    if (!user) {
      return null;
    }

    const passwordsMatch = await bcrypt.compare(password, user.password);

    if (passwordsMatch) {
      return user;
    }

    return null;
  }

  async login(user: User) {
    const payload: JwtPayload = {
      email: user.emailAddress,
      id: user._id,
      role: user.role,
      username: user.username,
      name: `${user.firstName} ${user.lastName}`,
    };

    return {
      token: this.jwtService.sign(payload, {
        expiresIn:
          this.configService.get('ENVIRONMENT') === 'development' ? '1d' : '1h',
      }),
    };
  }
}
