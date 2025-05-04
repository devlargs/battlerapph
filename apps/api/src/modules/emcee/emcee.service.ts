import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { CreateEmceeInput, UpdateEmceeInput } from './emcee.input';
import { Emcee, EmceeDocument } from './emcee.model';
import { EmceeConnection } from './emcee.resolver';

@Injectable()
export class EmceeService {
  constructor(
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
  ) {}

  async create(input: CreateEmceeInput) {
    return createUniqueDocument(this.emceeModel, input, 'alias');
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.emceeModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.emceeModel.deleteOne({ _id });
  }

  list(filters: FilterInput): Promise<EmceeConnection> {
    return paginateList(filters, this.emceeModel);
  }

  update(input: UpdateEmceeInput, _id: MongooseSchema.Types.ObjectId) {
    return this.emceeModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
