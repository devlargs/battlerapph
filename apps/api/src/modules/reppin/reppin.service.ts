import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { ForbiddenError } from '@nestjs/apollo';
import { ResourceNotFoundError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { RoleService } from '../common/role/role.service';
import { S3Service } from '../s3/s3.service';
import {
  CreateReppinInput,
  ReppinFilterInput,
  UpdateReppinInput,
} from './reppin.input';
import { Reppin, ReppinDocument } from './reppin.model';

@Injectable()
export class ReppinService {
  constructor(
    @InjectModel(Reppin.name) private reppinModel: Model<ReppinDocument>,
    private s3Service: S3Service,
    private roleService: RoleService,
  ) {}

  async create(input: CreateReppinInput) {
    let uploadResult: UploadResult | null;
    // An already uploaded image is passed through as is, no need to re-upload it
    if (input.imageSource && !input.image) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.imageSource,
        'reppin',
        input.name,
      );
    }

    return createUniqueDocument(
      this.reppinModel,
      { ...input, ...(uploadResult ? uploadResult : {}) },
      'name',
      async () => {
        if (uploadResult?.image) {
          await this.s3Service.deleteFile('reppin', uploadResult.image);
        }
      },
    );
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.reppinModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async delete(_id: MongooseSchema.Types.ObjectId, userEmail: string) {
    const reppin = await this.getById(_id, ['image']);

    if (!reppin) {
      throw new ResourceNotFoundError('Reppin not found');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (isSuperAdmin) {
      await this.s3Service.deleteFile('reppin', reppin.image);
      const data = await this.reppinModel.deleteOne({ _id });
      return Boolean(data.deletedCount);
    } else {
      throw new ForbiddenError(
        'You do not have permission to delete this reppin',
      );
    }
  }

  async list(filters: ReppinFilterInput) {
    return paginateWithFilters(this.reppinModel, filters);
  }

  async update(input: UpdateReppinInput, _id: MongooseSchema.Types.ObjectId) {
    const reppin = await this.getById(_id, ['image', 'imageSource', 'name']);

    if (!reppin) {
      throw new ResourceNotFoundError('Reppin not found');
    }

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateReppinInput>(
        input,
        reppin.image,
        'reppin',
        input.name || reppin.name,
        reppin.imageSource,
      );

    try {
      return this.reppinModel.findByIdAndUpdate(_id, updatedData, {
        new: true,
      });
    } catch (error) {
      if (updatedData?.image) {
        await this.s3Service.deleteFile('reppin', updatedData.image);
      }
      throw error;
    }
  }

  async countDocuments(withImage?: boolean) {
    return this.reppinModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }

  async getBySlug(slug: string) {
    return this.reppinModel.findOne({ slug }).exec();
  }

  async getByIds(ids: string[]) {
    return this.reppinModel.find({ _id: { $in: ids } }).exec();
  }
}
