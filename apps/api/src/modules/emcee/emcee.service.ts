import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { ForbiddenError } from '@nestjs/apollo';
import { PROVINCES } from 'src/constants/province';
import { ResourceInUseError, ResourceNotFoundError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { BattleService } from '../battle/battle.service';
import { RoleService } from '../common/role/role.service';
import { S3Service } from '../s3/s3.service';
import {
  CreateEmceeInput,
  EmceeFilterInput,
  HometownInput,
  UpdateEmceeInput,
} from './emcee.input';
import { Emcee, EmceeDocument, Hometown } from './emcee.model';
import { EmceeConnection } from './emcee.resolver';

@Injectable()
export class EmceeService {
  constructor(
    @InjectModel(Emcee.name) private emceeModel: Model<EmceeDocument>,
    private s3Service: S3Service,
    private battleService: BattleService,
    private roleService: RoleService,
  ) {}

  private populateHometownRegions(hometownInput: HometownInput[]): Hometown[] {
    if (!hometownInput || hometownInput.length === 0) {
      return [];
    }

    return hometownInput.map((hometown) => {
      const provinceData = PROVINCES[hometown.province];
      if (!provinceData) {
        throw new Error(`Invalid province: ${hometown.province}`);
      }

      return {
        city: hometown.city || undefined,
        province: hometown.province,
        region: provinceData.region,
      };
    });
  }

  async create(input: CreateEmceeInput) {
    let uploadResult: UploadResult | null;
    if (input.imageSource) {
      uploadResult = await this.s3Service.uploadFileFromUrl(
        input.imageSource,
        'emcee',
        input.alias,
      );
    }

    const processedInput = {
      ...input,
      ...(uploadResult ? uploadResult : {}),
      ...(input.hometown && {
        hometown: this.populateHometownRegions(input.hometown),
      }),
    };

    return createUniqueDocument(
      this.emceeModel,
      processedInput,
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

  async delete(_id: MongooseSchema.Types.ObjectId, userEmail: string) {
    const emcee = await this.getById(_id, ['image']);

    if (!emcee) {
      throw new ResourceNotFoundError('Emcee not found');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (isSuperAdmin) {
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
    return paginateWithFilters(this.emceeModel, filters);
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

    const processedData = {
      ...updatedData,
      ...(input.hometown && {
        hometown: this.populateHometownRegions(input.hometown),
      }),
    };

    try {
      return this.emceeModel.findByIdAndUpdate(_id, processedData, {
        new: true,
      });
    } catch (error) {
      if (processedData) {
        await this.s3Service.deleteFile('emcee', processedData.image);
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
    return this.emceeModel.findOne({ slug }).exec();
  }

  async getByIds(ids: string[]) {
    return this.emceeModel.find({ _id: { $in: ids } }).exec();
  }
}
