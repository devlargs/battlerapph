import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { Event, EventDocument } from './event.model';
import {
  CreateEventInput,
  ListEventInput,
  UpdateEventInput,
} from './event.input';

@Injectable()
export class EventService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
  ) {}

  async create(input: CreateEventInput) {
    const isExisting = await this.eventModel.find({
      name: { $regex: input.name, $options: 'i' },
    });

    if (!isExisting.length) {
      const response = new this.eventModel(input);
      return response.save();
    }

    throw new HttpException(
      `${input.name} is already existing`,
      HttpStatus.EXPECTATION_FAILED,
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
