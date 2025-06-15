import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  ForbiddenError,
  ResourceDeletionError,
  ResourceInUseError,
  ResourceNotFoundError,
  ResourceUpdateError,
} from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { buildStringFieldQuery } from 'src/utils/buildStringFieldQuery';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import {
  validateFacebookUrl,
  validateInstagramUrl,
  validateWebsiteUrl,
  validateXUrl,
} from 'src/validators';
import { IEventServiceHelpers } from '../event/event.interface';
import { S3Service } from '../s3/s3.service';
import {
  CreateLeagueInput,
  LeagueFilterInput,
  UpdateLeagueInput,
} from './league.input';
import { ILeagueServiceHelpers } from './league.interface';
import { League, LeagueDocument } from './league.model';
import { LeagueConnection } from './league.resolver';

@Injectable()
export class LeagueService implements ILeagueServiceHelpers {
  constructor(
    @InjectModel(League.name) private leagueModel: Model<LeagueDocument>,
    private readonly s3Service: S3Service,
    @Inject(forwardRef(() => 'EventServiceHelpers'))
    private readonly eventServiceHelpers: IEventServiceHelpers,
  ) {}

  async create(input: CreateLeagueInput) {
    let uploadResult: UploadResult | null;

    input.facebook && validateFacebookUrl(input.facebook);
    input.instagram && validateInstagramUrl(input.instagram);
    input.twitter && validateXUrl(input.twitter);
    input.website && validateWebsiteUrl(input.website);

    if (input.imageSource) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.imageSource,
        'league',
        input.name,
      );
    }

    return createUniqueDocument(
      this.leagueModel,
      { ...input, ...(uploadResult ? uploadResult : {}) },
      'name',
      async () => {
        if (uploadResult.image) {
          await this.s3Service.deleteFile('league', uploadResult.image);
        }
      },
    );
  }

  getById(_id: string, select?: string[]) {
    return this.leagueModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async getAllLeagues() {
    const leagues = await this.leagueModel
      .find()
      .select(['name'])
      .collation({ locale: 'en', strength: 1 })
      .sort({ name: 1 })
      .exec();
    return leagues;
  }

  async delete(_id: string, role: string) {
    const league = await this.getById(_id, ['image']);

    if (role !== 'superadmin') {
      throw new ForbiddenError(
        'You do not have permission to delete this league',
      );
    }

    if (!league) {
      throw new ResourceNotFoundError('League not found');
    }

    const hasEvent = await this.eventServiceHelpers.leagueHasEvent(_id);

    if (hasEvent) {
      throw new ResourceInUseError('League is associated with an event');
    }

    if (league.image) {
      await this.s3Service.deleteFile('league', league.image);
    }

    try {
      const data = await this.leagueModel.deleteOne({ _id });
      return Boolean(data.deletedCount);
    } catch (error) {
      throw new ResourceDeletionError('Failed to delete league');
    }
  }

  async list(filters: LeagueFilterInput): Promise<LeagueConnection> {
    const query = filters ? buildStringFieldQuery(filters) : {};
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const sort: Record<string, 1 | -1> = filters?.sortBy
      ? {
          [filters.sortBy]: filters.sortOrder
            ? filters.sortOrder === 'asc'
              ? 1
              : -1
            : 1,
        }
      : query.name
        ? { name: 1 }
        : { createdAt: -1 };

    const leagues = await this.leagueModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .collation({ locale: 'en', strength: 2 })
      .exec();

    const totalCount = await this.leagueModel.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    const edges = leagues.map((node) => ({ node }));

    const pageInfo = {
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      totalPages,
      totalCount,
      currentPage: page,
    };

    return { edges, pageInfo };
  }

  async update(input: UpdateLeagueInput, _id: string) {
    const league = await this.getById(_id, ['image', 'imageSource']);

    if (!league) {
      throw new ResourceNotFoundError('League not found');
    }

    input.facebook && validateFacebookUrl(input.facebook);
    input.instagram && validateInstagramUrl(input.instagram);
    input.twitter && validateXUrl(input.twitter);
    input.website && validateWebsiteUrl(input.website);

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateLeagueInput>(
        input,
        league.image,
        'league',
        input.name,
        league.imageSource,
      );

    try {
      return this.leagueModel.findOneAndUpdate({ _id }, updatedData, {
        new: true,
      });
    } catch (ex) {
      if (updatedData) {
        await this.s3Service.deleteFile('league', updatedData.image);
      }
      throw new ResourceUpdateError('Failed to update league');
    }
  }

  async countDocuments(withImage?: boolean) {
    return this.leagueModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }

  async getBySlug(slug: string) {
    return this.leagueModel.findOne({ slug });
  }
}
