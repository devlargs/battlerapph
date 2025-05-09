import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types';
import { ResourceInUseError } from 'src/types/errors';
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

  async create(input: CreateEventInput, session?: ClientSession) {
    return createUniqueDocument(this.eventModel, input, 'name', session);
  }

  getById(_id: string, select?: string[], session?: ClientSession) {
    return this.eventModel
      .findById(_id)
      .select(select || '')
      .session(session)
      .exec();
  }

  async delete(_id: MongooseSchema.Types.ObjectId, session?: ClientSession) {
    const battleCount = await this.battleModel
      .countDocuments({ event: _id })
      .session(session);
    if (battleCount > 0) {
      throw new ResourceInUseError('Event is associated with a battle');
    }
    return this.eventModel.deleteOne({ _id }).session(session);
  }

  async list(filters: FilterInput): Promise<EventConnection> {
    return paginateList(filters, this.eventModel);
  }

  update(
    input: UpdateEventInput,
    _id: MongooseSchema.Types.ObjectId,
    session?: ClientSession,
  ) {
    return this.eventModel
      .findOneAndUpdate({ _id }, { ...input }, { new: true })
      .session(session);
  }

  async locationHasEvent(location: MongooseSchema.Types.ObjectId) {
    const hasEvent = await this.eventModel.countDocuments({ location });
    return Boolean(hasEvent);
  }

  async leagueHasEvent(league: MongooseSchema.Types.ObjectId) {
    const hasEvent = await this.eventModel.countDocuments({ league });
    return Boolean(hasEvent);
  }
}
