import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { Battle } from '../battle/battle.model';
import { CreateEventInput, UpdateEventInput } from './event.input';
import { Event, EventDocument } from './event.model';
import { EventConnection } from './event.resolver';

@Injectable()
export class EventService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(Battle.name) private battleModel: Model<Battle>,
  ) {}

  async create(input: CreateEventInput) {
    return createUniqueDocument(this.eventModel, input, 'name');
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.eventModel.findById(_id).exec();
  }

  async delete(_id: MongooseSchema.Types.ObjectId) {
    // Check if event is referenced by any battles
    const battleCount = await this.battleModel.countDocuments({ event: _id });
    if (battleCount > 0) {
      throw new Error(
        'Cannot delete event as it is referenced by one or more battles',
      );
    }
    return this.eventModel.deleteOne({ _id });
  }

  async list(filters: FilterInput): Promise<EventConnection> {
    return paginateList(filters, this.eventModel);
  }

  update(input: UpdateEventInput, _id: MongooseSchema.Types.ObjectId) {
    // TODO - Check if the event exists
    // TODO - Check if location id is passed. if passed, check if it exists
    // TODO - Check if league id is passed. if passed, check if it exists

    return this.eventModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
