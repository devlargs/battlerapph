import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import {
  CreateLocationInput,
  ListLocationInput,
  UpdateLocationInput,
} from './location.input';
import { Location, LocationDocument } from './location.model';

@Injectable()
export class LocationService {
  constructor(
    @InjectModel(Location.name) private locationModel: Model<LocationDocument>,
  ) {}

  async create(input: CreateLocationInput) {
    return createUniqueDocument(this.locationModel, input, 'name');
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
