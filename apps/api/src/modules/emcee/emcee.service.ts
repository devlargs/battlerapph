import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { Emcee, EmceeDocument } from './emcee.model';
import {
  CreateEmceeInput,
  ListEmceeInput,
  UpdateEmceeInput,
} from './emcee.input';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';

@Injectable()
export class EmceeService {
  constructor(
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
  ) {}

  async create(input: CreateEmceeInput) {
    return createUniqueDocument(this.emceeModel, input, 'alias');
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.emceeModel.findById(_id).exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.emceeModel.deleteOne({ _id });
  }

  list(filters: ListEmceeInput) {
    return this.emceeModel.find({ ...filters }).sort({ name: 'ascending' });
  }

  update(input: UpdateEmceeInput, _id: MongooseSchema.Types.ObjectId) {
    return this.emceeModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
