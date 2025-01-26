import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { Emcee, EmceeDocument } from './emcee.model';
import {
  CreateEmceeInput,
  ListEmceeInput,
  UpdateEmceeInput,
} from './emcee.input';

@Injectable()
export class EmceeService {
  constructor(
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
  ) {}

  async create(input: CreateEmceeInput) {
    const isExisting = await this.emceeModel.find({
      alias: { $regex: input.alias, $options: 'i' },
    });

    if (!isExisting.length) {
      const response = new this.emceeModel(input);
      return response.save();
    }

    throw new HttpException(
      `${input.alias} is already existing`,
      HttpStatus.EXPECTATION_FAILED,
    );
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
