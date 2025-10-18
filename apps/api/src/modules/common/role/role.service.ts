import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserRole } from '../../../types/user-roles.type';
import { User, UserDocument } from '../../user/user.model';

@Injectable()
export class RoleService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) { }

  async getUserRoleByEmail(email: string): Promise<UserRole | null> {
    const user = await this.userModel
      .findOne({ emailAddress: email })
      .select('role')
      .exec();

    return user?.role || null;
  }

  async hasRole(email: string, requiredRole: UserRole): Promise<boolean> {
    const userRole = await this.getUserRoleByEmail(email);
    if (!userRole) return false;

    switch (requiredRole) {
      case UserRole.USER:
        return true; // All authenticated users have at least USER role
      case UserRole.ADMIN:
        return userRole === UserRole.ADMIN || userRole === UserRole.SUPERADMIN;
      case UserRole.SUPERADMIN:
        return userRole === UserRole.SUPERADMIN;
      default:
        return false;
    }
  }

  async hasAnyRole(email: string, requiredRoles: UserRole[]): Promise<boolean> {
    const userRole = await this.getUserRoleByEmail(email);
    if (!userRole) return false;

    for (const role of requiredRoles) {
      const hasRole = await this.hasRole(email, role);
      if (hasRole) return true;
    }

    return false;
  }

  async isSuperAdmin(email: string): Promise<boolean> {
    return this.hasRole(email, UserRole.SUPERADMIN);
  }

  async isAdmin(email: string): Promise<boolean> {
    return this.hasRole(email, UserRole.ADMIN);
  }

  async isUser(email: string): Promise<boolean> {
    return this.hasRole(email, UserRole.USER);
  }
}
