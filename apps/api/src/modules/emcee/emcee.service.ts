import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { ForbiddenError, ValidationError } from '@nestjs/apollo';
import { PREFIXES } from 'src/constants/prefixes';
import { PROVINCES } from 'src/constants/province';
import { ResourceInUseError, ResourceNotFoundError } from 'src/types/errors';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { BattleService } from '../battle/battle.service';
import { RoleService } from '../common/role/role.service';
import { ReppinService } from '../reppin/reppin.service';
import { S3Service } from '../s3/s3.service';
import { TechniqueService } from '../technique/technique.service';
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
    private reppinService: ReppinService,
    private techniqueService: TechniqueService,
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

  private async validateReppinIds(reppinIds: string[]) {
    if (!reppinIds || reppinIds.length === 0) {
      return;
    }

    const invalidIds = reppinIds.filter(
      (id) => !id.startsWith(PREFIXES.reppin),
    );
    if (invalidIds.length > 0) {
      throw new ValidationError(
        `Invalid reppin IDs: ${invalidIds.join(', ')}. Reppin IDs must start with '${PREFIXES.reppin}'`,
      );
    }

    const existingReppin = await this.reppinService.getByIds(reppinIds);
    const existingIds = existingReppin.map((r) => r._id);
    const notFoundIds = reppinIds.filter((id) => !existingIds.includes(id));

    if (notFoundIds.length > 0) {
      throw new ValidationError(`Reppin not found: ${notFoundIds.join(', ')}`);
    }
  }

  private async validateTechniqueIds(techniqueIds: string[]) {
    if (!techniqueIds || techniqueIds.length === 0) {
      return;
    }

    const invalidIds = techniqueIds.filter(
      (id) => !id.startsWith(PREFIXES.technique),
    );
    if (invalidIds.length > 0) {
      throw new ValidationError(
        `Invalid technique IDs: ${invalidIds.join(', ')}. Technique IDs must start with '${PREFIXES.technique}'`,
      );
    }

    const existingTechniques =
      await this.techniqueService.getByIds(techniqueIds);
    const existingIds = existingTechniques.map((t) => t._id);
    const notFoundIds = techniqueIds.filter((id) => !existingIds.includes(id));

    if (notFoundIds.length > 0) {
      throw new ValidationError(
        `Techniques not found: ${notFoundIds.join(', ')}`,
      );
    }
  }

  async create(input: CreateEmceeInput) {
    await this.validateReppinIds(input.reppin);
    await this.validateTechniqueIds(input.techniques);

    let uploadResult: UploadResult | null;
    // An already uploaded image is passed through as is, no need to re-upload it
    if (input.imageSource && !input.image) {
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
        if (uploadResult?.image) {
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
    const customQuery =
      filters?.isComplete === true
        ? { isComplete: true }
        : filters?.isComplete === false
          ? { $or: [{ isComplete: false }, { isComplete: { $exists: false } }] }
          : {};

    return paginateWithFilters(this.emceeModel, {
      ...filters,
      customQuery,
    });
  }

  async update(input: UpdateEmceeInput, _id: MongooseSchema.Types.ObjectId) {
    await this.validateReppinIds(input.reppin);
    await this.validateTechniqueIds(input.techniques);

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

  async getDetailsById(_id: MongooseSchema.Types.ObjectId) {
    const emcee = await this.emceeModel
      .findById(_id)
      .select('shortDescription longDescription hometown')
      .lean()
      .exec();
    if (!emcee) {
      throw new ResourceNotFoundError('Emcee not found');
    }
    return emcee;
  }

  async getBySlug(slug: string) {
    const emcee = await this.emceeModel.findOne({ slug }).exec();
    if (!emcee) {
      throw new ResourceNotFoundError('Emcee not found');
    }
    return emcee;
  }

  async getByIds(ids: string[]) {
    return this.emceeModel.find({ _id: { $in: ids } }).exec();
  }
}
