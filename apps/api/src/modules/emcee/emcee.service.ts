import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { ForbiddenError } from '@nestjs/apollo';
import { ResourceInUseError, ResourceNotFoundError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { buildStringFieldQuery } from 'src/utils/buildStringFieldQuery';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { BattleService } from '../battle/battle.service';
import { S3Service } from '../s3/s3.service';
import {
  CreateEmceeInput,
  EmceeFilterInput,
  UpdateEmceeInput,
} from './emcee.input';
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
    if (input.imageSource) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.imageSource,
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

  async list(filters: EmceeFilterInput): Promise<EmceeConnection> {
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
      : query.alias
        ? { alias: 1 }
        : { createdAt: -1 };

    const emcees = await this.emceeModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .collation({ locale: 'en', strength: 2 })
      .exec();

    const totalCount = await this.emceeModel.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    const edges = emcees.map((node) => ({ node }));

    const pageInfo = {
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      totalPages,
      totalCount,
      currentPage: page,
    };

    return { edges, pageInfo };
  }

  async update(input: UpdateEmceeInput, _id: MongooseSchema.Types.ObjectId) {
    const emcee = await this.getById(_id, ['image', 'imageSource', 'alias']);

    if (!emcee) {
      throw new ResourceNotFoundError('Emcee not found');
    }

    const updatedData =
      await this.s3Service.transformUpdateInput<UpdateEmceeInput>(
        input,
        emcee.image,
        'emcee',
        input.alias || emcee.alias,
        emcee.imageSource,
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

  async countDocuments(withImage?: boolean) {
    return this.emceeModel.countDocuments({
      ...(withImage && { image: { $exists: true, $nin: [null, ''] } }),
    });
  }

  async getBySlug(slug: string) {
    return this.emceeModel.findOne({ slug });
  }
}
