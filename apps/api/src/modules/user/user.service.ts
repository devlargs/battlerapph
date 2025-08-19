import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcrypt';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types';
import {
  FileOperationError,
  ForbiddenError,
  ResourceNotFoundError,
  ValidationError,
} from 'src/types/errors';
import { paginateList } from 'src/utils/paginateList';
import { RoleService } from '../common/role/role.service';
import { S3Service } from '../s3/s3.service';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User, UserDocument } from './user.model';
import { UserConnection } from './user.resolver';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private configService: ConfigService,
    private s3Service: S3Service,
    private roleService: RoleService,
  ) {}

  async create(input: CreateUserInput) {
    const existingUser = await this.userModel.findOne({
      emailAddress: input.emailAddress,
    });
    if (existingUser) {
      throw new ValidationError('Email address already exists');
    }

    if (input.password !== input.confirmPassword) {
      throw new ValidationError('Password and confirm password do not match');
    }

    const salt = parseInt(this.configService.get('BCRYPT_SALT_ROUNDS'));
    const password = await bcrypt.hash(input.confirmPassword, salt);

    const response = new this.userModel({
      ...input,
      password,
    });
    return response.save();
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.userModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  getByEmail(emailAddress: string) {
    return this.userModel
      .findOne({ emailAddress })
      .select([
        'password',
        'emailAddress',
        'role',
        'username',
        'firstName',
        'lastName',
      ])
      .exec();
  }

  async delete(
    _id: MongooseSchema.Types.ObjectId,
    userEmail: string,
    userId: string,
  ) {
    if (_id.toString() === userId) {
      throw new ValidationError('You cannot delete your own account');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
      throw new ForbiddenError(
        'You do not have permission to delete this user',
      );
    }

    const user = await this.getById(_id, ['image']);

    if (user?.image) {
      const imageUrl = user.image;
      const filename = imageUrl.split('/').pop();

      if (filename) {
        try {
          await this.s3Service.deleteFile('user', filename);
        } catch (error) {
          throw new FileOperationError(
            `Failed to delete image from S3: ${error.message}`,
          );
        }
      }
    }

    const { deletedCount } = await this.userModel.deleteOne({ _id });
    return Boolean(deletedCount);
  }

  async list(filters: FilterInput): Promise<UserConnection> {
    return paginateList(filters, this.userModel);
  }

  async update(input: UpdateUserInput, _id: MongooseSchema.Types.ObjectId) {
    const currentUser = await this.getById(_id, ['image']);

    if (!currentUser) {
      throw new ResourceNotFoundError('User not found');
    }

    if (
      currentUser?.image &&
      (input.image === null || input.image !== currentUser.image)
    ) {
      const imageUrl = currentUser.image;
      const filename = imageUrl.split('/').pop();

      if (filename) {
        try {
          await this.s3Service.deleteFile('user', filename);
        } catch (error) {
          throw new FileOperationError(
            `Failed to delete old image from S3: ${error.message}`,
          );
        }
      }
    }

    return this.userModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }

  async countDocuments(withImage?: boolean) {
    return this.userModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }
}
