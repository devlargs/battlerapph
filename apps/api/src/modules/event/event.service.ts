import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types/filter.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { CreateEventInput, UpdateEventInput } from './event.input';
import { Event, EventDocument } from './event.model';

@Injectable()
export class EventService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
  ) {}

  async create(input: CreateEventInput) {
    return createUniqueDocument(this.eventModel, input, 'name');
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.eventModel.findById(_id).exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.eventModel.deleteOne({ _id });
  }

  async list(filters: FilterInput) {
    const query = {};
    const skip = filters?.limit * (filters?.page - 1);
    const limit = filters?.limit;

    if (filters?.searchText && filters?.queryField) {
      query[filters.queryField] = { $regex: filters.searchText, $options: 'i' };
    }

    const data = await this.eventModel.find(query).skip(skip).limit(limit);
    const count = await this.eventModel.countDocuments(query);

    return {
      data,
      totalCount: count,
      totalPages: Math.ceil(count / limit),
      currentPage: filters?.page,
    };
  }

  update(input: UpdateEventInput, _id: MongooseSchema.Types.ObjectId) {
    return this.eventModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
