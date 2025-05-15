import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Schema as MongooseSchema } from 'mongoose';
import { FilterInput } from 'src/types';
import {
  ResourceCreationError,
  ResourceInUseError,
  ResourceUpdateError,
} from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { Battle } from '../battle/battle.model';
import { S3Service } from '../s3/s3.service';
import { CreateEventInput, UpdateEventInput } from './event.input';
import { Event, EventDocument } from './event.model';
import { EventConnection } from './event.resolver';

@Injectable()
export class EventService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(Battle.name) private battleModel: Model<Battle>,
    private s3Service: S3Service,
  ) {}

  async create(input: CreateEventInput) {
    let uploadResult: UploadResult | null;

    if (input.image_source) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.image_source,
        'event',
        input.name,
      );
    }

    try {
      return createUniqueDocument(
        this.eventModel,
        { ...input, ...(uploadResult ? uploadResult : {}) },
        'name',
      );
    } catch (ex) {
      if (uploadResult) {
        await this.s3Service.deleteFile('event', uploadResult.image);
      }
      throw new ResourceCreationError('Failed to create event');
    }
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

  async update(input: UpdateEventInput, _id: MongooseSchema.Types.ObjectId) {
    const event = await this.getById(_id.toString(), ['image']);

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateEventInput>(
        input,
        event.image,
        'event',
        input.name,
      );

    try {
      return this.eventModel.findOneAndUpdate(
        { _id },
        { ...updatedData },
        { new: true },
      );
    } catch (ex) {
      if (updatedData) {
        await this.s3Service.deleteFile('event', updatedData.image);
      }
      throw new ResourceUpdateError('Failed to update event');
    }
  }

  async locationHasEvent(location: MongooseSchema.Types.ObjectId) {
    const hasEvent = await this.eventModel.countDocuments({ location });
    return Boolean(hasEvent);
  }

  async leagueHasEvent(league: MongooseSchema.Types.ObjectId) {
    const hasEvent = await this.eventModel.countDocuments({ league });
    return Boolean(hasEvent);
  }

  async getAllEvents() {
    const events = await this.eventModel
      .find()
      .select(['name'])
      .collation({ locale: 'en', strength: 1 })
      .sort({ name: 1 })
      .exec();
    return events;
  }
}
