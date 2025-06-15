import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PROVINCES } from 'src/constants/province';
import { REGIONS } from 'src/constants/regions';
import {
  ForbiddenError,
  ResourceInUseError,
  ResourceNotFoundError,
  ResourceUpdateError,
} from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { buildStringFieldQuery } from 'src/utils/buildStringFieldQuery';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { IEventServiceHelpers } from '../event/event.interface';
import { S3Service } from '../s3/s3.service';
import {
  CreateLocationInput,
  LocationFilterInput,
  UpdateLocationInput,
} from './location.input';
import { Location, LocationDocument } from './location.model';
import { LocationConnection } from './location.resolver';

@Injectable()
export class LocationService {
  constructor(
    @InjectModel(Location.name) private locationModel: Model<LocationDocument>,
    private readonly s3Service: S3Service,
    @Inject(forwardRef(() => 'EventServiceHelpers'))
    private eventServiceHelpers: IEventServiceHelpers,
  ) {}

  async create(input: CreateLocationInput) {
    let uploadResult: UploadResult | null;

    if (input.imageSource) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.imageSource,
        'location',
        input.name,
      );
    }

    const regionId = PROVINCES[input.province].region;

    return createUniqueDocument(
      this.locationModel,
      {
        ...input,
        ...(uploadResult ? uploadResult : {}),
        region: REGIONS[regionId].label,
      },
      'name',
      async () => {
        if (uploadResult.image) {
          await this.s3Service.deleteFile('location', uploadResult.image);
        }
      },
    );
  }

  getById(_id: string, select?: string[]) {
    return this.locationModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  getBySlug(slug: string) {
    return this.locationModel.findOne({ slug }).exec();
  }

  async delete(_id: string, role: string) {
    if (role !== 'superadmin') {
      throw new ForbiddenError(
        'You do not have permission to delete this location',
      );
    }

    const location = await this.getById(_id, ['image']);

    if (!location) {
      throw new ResourceNotFoundError('Location not found');
    }

    const locationHasEvent =
      await this.eventServiceHelpers.locationHasEvent(_id);

    if (locationHasEvent) {
      throw new ResourceInUseError('Location is associated with an event');
    }

    const data = await this.locationModel.deleteOne({ _id });
    await this.s3Service.deleteFile('location', location.image);
    return Boolean(data.deletedCount);
  }

  async list(filters: LocationFilterInput): Promise<LocationConnection> {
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

    const locations = await this.locationModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .collation({ locale: 'en', strength: 2 })
      .exec();

    const totalCount = await this.locationModel.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    const edges = locations.map((node) => ({ node }));

    const pageInfo = {
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      totalPages,
      totalCount,
      currentPage: page,
    };

    return { edges, pageInfo };
  }

  async update(input: UpdateLocationInput, _id: string) {
    const location = await this.getById(_id, [
      'image',
      'imageSource',
      'province',
    ]);

    if (!location) {
      throw new ResourceNotFoundError('Location not found');
    }

    const regionId = PROVINCES[input.province || location.province].region;

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateLocationInput>(
        {
          ...input,
          region: REGIONS[regionId].label,
        },
        location.image,
        'location',
        input.name,
        location.imageSource,
      );

    try {
      return this.locationModel.findOneAndUpdate({ _id }, updatedData, {
        new: true,
      });
    } catch (ex) {
      if (updatedData) {
        await this.s3Service.deleteFile('location', updatedData.image);
      }
      throw new ResourceUpdateError('Failed to update location');
    }
  }

  async countDocuments(withImage?: boolean) {
    return this.locationModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }
}
