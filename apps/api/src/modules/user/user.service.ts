import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types/filter.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User, UserDocument } from './user.model';
import { UserConnection } from './user.resolver';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(input: CreateUserInput) {
    return createUniqueDocument(this.userModel, input, 'emailAddress');
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.userModel.findById(_id).exec();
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
