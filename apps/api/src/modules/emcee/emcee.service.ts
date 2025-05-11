import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types';
import { FileOperationError, ValidationError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { getImageFile } from 'src/utils/getImageFile';
import { paginateList } from 'src/utils/paginateList';
import { FileUploadController } from '../file-upload/file-upload.controller';
import { CreateEmceeInput, UpdateEmceeInput } from './emcee.input';
import { Emcee, EmceeDocument } from './emcee.model';
import { EmceeConnection } from './emcee.resolver';

@Injectable()
export class EmceeService {
  constructor(
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
    private fileUploadController: FileUploadController,
  ) {}

  async create(input: CreateEmceeInput) {
    let uploadResult: UploadResult | null;
    try {
      if (input.image_source) {
        const file = await getImageFile(input.image_source);

        try {
          uploadResult = await this.fileUploadController.uploadFile(
            file,
            'multipart/form-data',
            'emcee',
            input.alias,
          );
        } catch (error) {
          throw new FileOperationError(
            `Failed to upload battle thumbnail: ${error.message}`,
          );
        }
      }

      return createUniqueDocument(
        this.emceeModel,
        { ...input, ...(uploadResult ? uploadResult : {}) },
        'alias',
      );
    } catch (error) {
      if (uploadResult) {
        await this.fileUploadController.deleteFile('emcee', uploadResult.image);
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

  update(input: UpdateEmceeInput, _id: MongooseSchema.Types.ObjectId) {
    return this.emceeModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
