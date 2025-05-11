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
import { FileUploadService } from '../file-upload/file-upload.service';
import { S3Service } from '../s3/s3.service';
import { CreateEmceeInput, UpdateEmceeInput } from './emcee.input';
import { Emcee, EmceeDocument } from './emcee.model';
import { EmceeConnection } from './emcee.resolver';
@Injectable()
export class EmceeService {
  constructor(
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
    private fileUploadController: FileUploadController,
    private fileUploadService: FileUploadService,
    private s3Service: S3Service,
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
    let uploadResult: UploadResult | null = null;

    try {
      if (
        input.image_source &&
        input.image_source !== currentEmcee?.image_source
      ) {
        if (currentEmcee?.image) {
          const imageUrl = currentEmcee.image;
          const filename = imageUrl.split('/').pop();

          if (filename) {
            try {
              await this.fileUploadService.deleteFile('emcee', filename);
            } catch (error) {
              throw new FileOperationError(
                `Failed to delete old image from S3: ${error.message}`,
              );
            }
          }
        }

        const file = await getImageFile(input.image_source);
        try {
          uploadResult = await this.fileUploadController.uploadFile(
            file,
            'multipart/form-data',
            'emcee',
            input.alias || currentEmcee.alias,
          );
        } catch (error) {
          throw new FileOperationError(
            `Failed to upload new image: ${error.message}`,
          );
        }
      }

      const updateData = {
        ...input,
        ...(uploadResult ? uploadResult : {}),
      };

      return this.emceeModel.findByIdAndUpdate(_id, updateData, { new: true });
    } catch (error) {
      if (uploadResult) {
        await this.s3Service.deleteFile('emcee', uploadResult.image);
      }
      throw error;
    }
  }
}
