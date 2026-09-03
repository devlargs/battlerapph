import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { S3Service } from '../s3/s3.service';
import {
  CreateFounderInput,
  FounderFilterInput,
  UpdateFounderInput,
} from './founder.input';
import { Founder, FounderDocument } from './founder.model';
import { FounderConnection } from './founder.types';

@Injectable()
export class FounderService {
  constructor(
    @InjectModel(Founder.name) private founderModel: Model<FounderDocument>,
    private readonly s3Service: S3Service,
  ) {}

  async create(input: CreateFounderInput) {
    let uploadResult: UploadResult | null;

    // An already uploaded image is passed through as is, no need to re-upload it
    if (input.imageSource && !input.image) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.imageSource,
        'founder',
        input.alias,
      );
    }

    return createUniqueDocument(
      this.founderModel,
      { ...input, ...(uploadResult ? uploadResult : {}) },
      'alias',
      async () => {
        if (uploadResult?.image) {
          await this.s3Service.deleteFile('founder', uploadResult.image);
        }
      },
    );
  }

  getById(_id: string, select?: string[]): Promise<FounderDocument | null> {
    return this.founderModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async list(filters: FounderFilterInput): Promise<FounderConnection> {
    return paginateWithFilters(this.founderModel, filters);
  }

  async update(
    input: UpdateFounderInput,
    id: string,
  ): Promise<FounderDocument | null> {
    const founder = await this.getById(id, ['image', 'imageSource']);

    if (!founder) {
      return null;
    }

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateFounderInput>(
        input,
        founder.image,
        'founder',
        input.alias,
        founder.imageSource,
      );

    return this.founderModel.findOneAndUpdate({ _id: id }, updatedData, {
      new: true,
    });
  }

  async delete(_id: string): Promise<boolean> {
    const founder = await this.getById(_id, ['image']);

    if (founder?.image) {
      await this.s3Service.deleteFile('founder', founder.image);
    }

    const { deletedCount } = await this.founderModel.deleteOne({ _id });
    return Boolean(deletedCount);
  }

  async getByIds(ids: string[]): Promise<FounderDocument[]> {
    return this.founderModel.find({ _id: { $in: ids } }).exec();
  }

  async getBySlug(slug: string) {
    return this.founderModel.findOne({ slug }).exec();
  }
}
