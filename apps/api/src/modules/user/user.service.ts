import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcrypt';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types/filter.type';
import { isDocumentUnique } from 'src/utils/isDocumentUnique';
import { paginateList } from 'src/utils/paginateList';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User, UserDocument } from './user.model';
import { UserConnection } from './user.resolver';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private configService: ConfigService,
  ) {}

  async create(input: CreateUserInput) {
    const salt = parseInt(this.configService.get('BCRYPT_SALT_ROUNDS'));

    const isUnique = await isDocumentUnique(
      this.userModel,
      input,
      'emailAddress',
    );

    if (isUnique) {
      throw new Error('Email address already exists');
    }

    if (input.confirmPassword !== input.password) {
      throw new Error('Password and confirm password do not match');
    } else {
      const password = await bcrypt.hash(input.confirmPassword, salt);

      const response = new this.userModel({
        ...input,
        password,
      });
      return response.save();
    }
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.userModel.findById(_id).exec();
  }

  getByEmail(emailAddress: string) {
    return this.userModel.findOne({ emailAddress }).exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.userModel.deleteOne({ _id });
  }

  async list(filters: FilterInput): Promise<UserConnection> {
    return paginateList(filters, this.userModel);
  }

  update(input: UpdateUserInput, _id: MongooseSchema.Types.ObjectId) {
    return this.userModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
