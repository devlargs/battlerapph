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
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { RoleService } from '../common/role/role.service';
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
    private roleService: RoleService,
  ) {}

  async create(input: CreateLocationInput) {
    let uploadResult: UploadResult | null;

    // An already uploaded image is passed through as is, no need to re-upload it
    if (input.imageSource && !input.image) {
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
        region: REGIONS[regionId]?.label || '',
      },
      'name',
      async () => {
        if (uploadResult?.image) {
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

  async delete(_id: string, userEmail: string) {
    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (!isSuperAdmin) {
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
    const customQuery =
      filters?.isComplete === true
        ? { isComplete: true }
        : filters?.isComplete === false
          ? { $or: [{ isComplete: false }, { isComplete: { $exists: false } }] }
          : {};

    return paginateWithFilters(this.locationModel, {
      ...filters,
      customQuery,
    });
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
