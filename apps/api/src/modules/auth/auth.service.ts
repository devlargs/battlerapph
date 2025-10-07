import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { SignedInVia, UserRole } from 'src/types';
import { User } from '../user/user.model';
import { UserService } from '../user/user.service';

export type JwtPayload = {
  email: string;
  id: string;
  username: string;
  name: string;
  role?: string;
};

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  private getGoogleClient(): OAuth2Client {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    return new OAuth2Client(clientId);
  }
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
      username: user.username,
      name: `${user.firstName} ${user.lastName}`,
    };

    const superAdminExpiry =
      this.configService.get('ENVIRONMENT') === 'development' ? '1d' : '1h';

    return {
      token: this.jwtService.sign(payload, {
        expiresIn: user.role === UserRole.SUPERADMIN ? superAdminExpiry : '1h',
      }),
    };
  }

  async loginWithGoogle(
    idToken: string,
    ipAddress?: string,
  ): Promise<User | null> {
    const client = this.getGoogleClient();
    const ticket = await client.verifyIdToken({
      idToken,
      audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
    });

    const payload = ticket.getPayload();
    if (!payload?.email) {
      return null;
    }

    const emailAddress = payload.email;
    const firstName = payload.given_name || '';
    const lastName = payload.family_name || '';
    const image = payload.picture || '';

    const user = await this.usersService.getByEmail(emailAddress);
    if (!user) {
      const newUser = await this.usersService.createFromAuthProvider({
        emailAddress,
        firstName,
        lastName,
        image,
        signedInVia: SignedInVia.GOOGLE,
        ipAddress,
      });
      return newUser as User;
    }

    return user as User;
  }
}
