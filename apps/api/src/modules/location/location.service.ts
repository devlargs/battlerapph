import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { Location, LocationDocument } from './location.model';
import {
  CreateLocationInput,
  ListLocationInput,
  UpdateLocationInput,
} from './location.input';

@Injectable()
export class LocationService {
  constructor(
    @InjectModel(Location.name) private locationModel: Model<LocationDocument>,
  ) {}

  async create(input: CreateLocationInput) {
    const isExisting = await this.locationModel.find({
      name: { $regex: input.name, $options: 'i' },
    });

    if (!isExisting.length) {
      const response = new this.locationModel(input);
      return response.save();
    }

    throw new HttpException(
      `${input.name} is already existing`,
      HttpStatus.EXPECTATION_FAILED,
    );
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.locationModel.findById(_id).exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.locationModel.deleteOne({ _id });
  }

  list(filters: ListLocationInput) {
    return this.locationModel.find({ ...filters }).sort({ name: 'ascending' });
  }

  update(input: UpdateLocationInput, _id: MongooseSchema.Types.ObjectId) {
    return this.locationModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
