import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types';
import { ValidationError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { S3Service } from '../s3/s3.service';
import { CreateEmceeInput, UpdateEmceeInput } from './emcee.input';
import { Emcee, EmceeDocument } from './emcee.model';
import { EmceeConnection } from './emcee.resolver';
@Injectable()
export class EmceeService {
  constructor(
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
    private s3Service: S3Service,
  ) {}

  async create(input: CreateEmceeInput) {
    let uploadResult: UploadResult | null;
    try {
      if (input.image_source) {
        uploadResult = await this.s3Service.uploadFileFromUrl(
          input.image_source,
          'emcee',
          input.alias,
        );
      }

      return createUniqueDocument(
        this.emceeModel,
        { ...input, ...(uploadResult ? uploadResult : {}) },
        'alias',
      );
    } catch (error) {
      if (uploadResult) {
        await this.s3Service.deleteFile('emcee', uploadResult.image);
      }
      throw new ValidationError('Failed to create emcee');
    }
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.emceeModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.emceeModel.deleteOne({ _id });
  }

  list(filters: FilterInput): Promise<EmceeConnection> {
    return paginateList(filters, this.emceeModel);
  }

  async update(input: UpdateEmceeInput, _id: MongooseSchema.Types.ObjectId) {
    const currentEmcee = await this.getById(_id, ['image', 'image_source']);
    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateEmceeInput>(
        input,
        currentEmcee.image,
        'emcee',
        input.alias || currentEmcee.alias,
      );

    try {
      return this.emceeModel.findByIdAndUpdate(_id, updatedData, { new: true });
    } catch (error) {
      if (updatedData) {
        await this.s3Service.deleteFile('emcee', updatedData.image);
      }
      throw error;
    }
  }
}
