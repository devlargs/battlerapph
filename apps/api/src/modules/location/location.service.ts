import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { PROVINCES } from 'src/constants/province';
import { REGIONS } from 'src/constants/regions';
import { FilterInput } from 'src/types';
import { ResourceCreationError, ResourceUpdateError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { S3Service } from '../s3/s3.service';
import { CreateLocationInput, UpdateLocationInput } from './location.input';
import { Location, LocationDocument } from './location.model';
import { LocationConnection } from './location.resolver';

@Injectable()
export class LocationService {
  constructor(
    @InjectModel(Location.name) private locationModel: Model<LocationDocument>,
    private readonly s3Service: S3Service,
  ) {}

  async create(input: CreateLocationInput) {
    let uploadResult: UploadResult | null;

    try {
      if (input.image_source) {
        uploadResult = await this.s3Service.uploadFileFromUrl(
          input.image_source,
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
      );
    } catch (ex) {
      if (uploadResult) {
        await this.s3Service.deleteFile('location', uploadResult.image);
      }
      throw new ResourceCreationError('Failed to create location');
    }
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.locationModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  getBySlug(slug: string) {
    return this.locationModel
      .findOne({ slug })
      .select(['address', 'name', 'email', 'phone'])
      .exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.locationModel.deleteOne({ _id });
  }

  list(filters: FilterInput): Promise<LocationConnection> {
    return paginateList(filters, this.locationModel);
  }

  async update(input: UpdateLocationInput, _id: MongooseSchema.Types.ObjectId) {
    const currentLocation = await this.getById(_id, ['image']);

    const regionId = PROVINCES[input.province].region;

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateLocationInput>(
        {
          ...input,
          region: REGIONS[regionId].label,
        },
        currentLocation.image,
        'location',
        input.name,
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
}
