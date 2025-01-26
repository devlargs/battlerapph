import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { Event, EventDocument } from './event.model';
import {
  CreateEventInput,
  ListEventInput,
  UpdateEventInput,
} from './event.input';

const createUniqueDocument = async <T, U>(
  model: Model<T>,
  input: U,
  key: string,
) => {
  const normalizedName = input[key].trim().toLowerCase();

  const isExisting = await model.findOne({
    // TODO - implement a search via key (not specific to "name")
    name: { $regex: `^${normalizedName}$`, $options: 'i' },
  });

  if (isExisting) {
    throw new HttpException(
      `${input[key]} is already existing`,
      HttpStatus.EXPECTATION_FAILED,
    );
  }
  const response = new model(input);
  return response.save();
};

@Injectable()
export class EventService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
  ) {}

  async create(input: CreateEventInput) {
    return createUniqueDocument<EventDocument, CreateEventInput>(
      this.eventModel,
      input,
      'name',
    );
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.eventModel.findById(_id).exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.eventModel.deleteOne({ _id });
  }

  list(filters: ListEventInput) {
    return this.eventModel.find({ ...filters }).sort({ name: 'ascending' });
  }

  update(input: UpdateEventInput, _id: MongooseSchema.Types.ObjectId) {
    return this.eventModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
