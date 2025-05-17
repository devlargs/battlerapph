import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { ForbiddenError } from '@nestjs/apollo';
import { FilterInput } from 'src/types';
import { ResourceInUseError, ResourceNotFoundError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { BattleService } from '../battle/battle.service';
import { S3Service } from '../s3/s3.service';
import { CreateEmceeInput, UpdateEmceeInput } from './emcee.input';
import { Emcee, EmceeDocument } from './emcee.model';
import { EmceeConnection } from './emcee.resolver';
@Injectable()
export class EmceeService {
  constructor(
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
    private s3Service: S3Service,
    private battleService: BattleService,
  ) {}

  async create(input: CreateEmceeInput) {
    let uploadResult: UploadResult | null;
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
      async () => {
        if (uploadResult.image) {
          await this.s3Service.deleteFile('emcee', uploadResult.image);
        }
      },
    );
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.emceeModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async delete(_id: MongooseSchema.Types.ObjectId, role: string) {
    const emcee = await this.getById(_id, ['image']);

    if (!emcee) {
      throw new ResourceNotFoundError('Emcee not found');
    }

    if (role === 'superadmin') {
      const emceeHasBattle = await this.battleService.emceeHasBattle(_id);

      if (emceeHasBattle) {
        throw new ResourceInUseError('Emcee is associated with a battle');
      }

      await this.s3Service.deleteFile('emcee', emcee.image);
      const data = await this.emceeModel.deleteOne({ _id });
      return Boolean(data.deletedCount);
    } else {
      throw new ForbiddenError(
        'You do not have permission to delete this emcee',
      );
    }
  }

  list(filters: FilterInput): Promise<EmceeConnection> {
    return paginateList(filters, this.emceeModel);
  }

  async update(input: UpdateEmceeInput, _id: MongooseSchema.Types.ObjectId) {
    const currentEmcee = await this.getById(_id, ['image', 'image_source']);

    if (!currentEmcee) {
      throw new ResourceNotFoundError('Emcee not found');
    }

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
