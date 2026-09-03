import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import {
  ForbiddenError,
  ResourceDeletionError,
  ResourceNotFoundError,
  ResourceUpdateError,
} from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { IBattleServiceHelpers } from '../battle/battle.interface';
import { RoleService } from '../common/role/role.service';
import { ILeagueServiceHelpers } from '../league/league.interface';
import { LocationService } from '../location/location.service';
import { S3Service } from '../s3/s3.service';
import {
  CreateEventInput,
  EventFilterInput,
  UpdateEventInput,
} from './event.input';
import { IEventServiceHelpers } from './event.interface';
import { Event, EventDocument } from './event.model';
import { EventConnection } from './event.resolver';

@Injectable()
export class EventService implements IEventServiceHelpers {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    private s3Service: S3Service,
    @Inject(forwardRef(() => 'LeagueServiceHelpers'))
    private leagueService: ILeagueServiceHelpers,
    private locationService: LocationService,
    @Inject(forwardRef(() => 'BattleServiceHelpers'))
    private battleService: IBattleServiceHelpers,
    private roleService: RoleService,
  ) {}

  async create(input: CreateEventInput) {
    const league = await this.leagueService.getById(input.league, ['_id']);
    const location = await this.locationService.getById(input.location, [
      '_id',
    ]);

    if (!league) {
      throw new ResourceNotFoundError('League not found');
    }

    if (!location) {
      throw new ResourceNotFoundError('Location not found');
    }

    let uploadResult: UploadResult | null;
    // An already uploaded image is passed through as is, no need to re-upload it
    if (input.imageSource && !input.image) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.imageSource,
        'event',
        input.name,
      );
    }
    return createUniqueDocument(
      this.eventModel,
      { ...input, ...(uploadResult ? uploadResult : {}) },
      'name',
      async () => {
        if (uploadResult?.image) {
          await this.s3Service.deleteFile('event', uploadResult.image);
        }
      },
    );
  }

  getById(_id: string, select?: string[], session?: ClientSession) {
    return this.eventModel
      .findById(_id)
      .select(select || '')
      .session(session)
      .exec();
  }

  async delete(_id: string, userEmail: string) {
    const event = await this.getById(_id, ['image']);

    if (!event) {
      throw new ResourceNotFoundError('Event not found');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
      throw new ForbiddenError(
        'You do not have permission to delete this event',
      );
    }

    try {
      const eventHasBattle = await this.battleService.eventHasBattle(_id);

      if (eventHasBattle) {
        throw new Error('Event is associated with a battle');
      }

      const data = await this.eventModel.deleteOne({ _id });
      await this.s3Service.deleteFile('event', event.image);
      return Boolean(data.deletedCount);
    } catch (error) {
      throw new ResourceDeletionError(error.message);
    }
  }

  async list(filters: EventFilterInput): Promise<EventConnection> {
    const customQuery =
      filters?.isComplete === true
        ? { isComplete: true }
        : filters?.isComplete === false
          ? { $or: [{ isComplete: false }, { isComplete: { $exists: false } }] }
          : {};

    return paginateWithFilters(this.eventModel, {
      ...filters,
      customQuery,
    });
  }

  async update(input: UpdateEventInput, _id: string) {
    const event = await this.getById(_id, ['image', 'imageSource']);

    if (!event) {
      throw new ResourceNotFoundError('Event not found');
    }

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateEventInput>(
        input,
        event.image,
        'event',
        input.name,
        event.imageSource,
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

  async locationHasEvent(location: string) {
    const hasEvent = await this.eventModel.countDocuments({ location });
    return Boolean(hasEvent);
  }

  async countDocuments(withImage?: boolean) {
    return this.eventModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }

  async getEventBySlug(slug: string) {
    return this.eventModel.findOne({ slug }).exec();
  }

  // CUSTOM QUERIES
  async leagueHasEvent(league: string) {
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

  async getEventByLocation(location: string) {
    const events = await this.eventModel
      .find({ location })
      .collation({ locale: 'en', strength: 1 })
      .sort({ name: 1 })
      .exec();
    return events;
  }

  async getEventByLeague(league: string, filters: EventFilterInput) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const sortField = filters?.sortBy || 'createdAt';
    const sortDirection: 1 | -1 = filters?.sortOrder === 'desc' ? -1 : 1;

    const sort: Record<string, 1 | -1> = sortField
      ? { [sortField]: sortDirection }
      : { createdAt: -1 };

    const [docs, totalCount] = await Promise.all([
      this.eventModel
        .find({ league })
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .collation({ locale: 'en', strength: 2 })
        .exec(),
      this.eventModel.countDocuments({ league }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      edges: docs.map((node) => ({ node })),
      pageInfo: {
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
        totalPages,
        totalCount,
        currentPage: page,
      },
    };
  }
}
