import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { CreateLocationInput, UpdateLocationInput } from './location.input';
import { Location, LocationDocument } from './location.model';
import { LocationConnection } from './location.resolver';

@Injectable()
export class LocationService {
  constructor(
    @InjectModel(Location.name) private locationModel: Model<LocationDocument>,
  ) {}

  async create(input: CreateLocationInput) {
    return createUniqueDocument(this.locationModel, input, 'name');
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.locationModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.locationModel.deleteOne({ _id });
  }

  list(filters: FilterInput): Promise<LocationConnection> {
    return paginateList(filters, this.locationModel);
  }

  update(input: UpdateLocationInput, _id: MongooseSchema.Types.ObjectId) {
    return this.locationModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
