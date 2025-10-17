import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { ForbiddenError } from '@nestjs/apollo';
import { ResourceNotFoundError } from 'src/types/errors';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import { RoleService } from '../common/role/role.service';
import {
  CreateTechniqueInput,
  TechniqueFilterInput,
  UpdateTechniqueInput,
} from './technique.input';
import { Technique, TechniqueDocument } from './technique.model';

@Injectable()
export class TechniqueService {
  constructor(
    @InjectModel(Technique.name)
    private techniqueModel: Model<TechniqueDocument>,
    private roleService: RoleService,
  ) {}

  async create(input: CreateTechniqueInput) {
    return createUniqueDocument(this.techniqueModel, input, 'name');
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.techniqueModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async delete(_id: MongooseSchema.Types.ObjectId, userEmail: string) {
    const technique = await this.getById(_id);

    if (!technique) {
      throw new ResourceNotFoundError('Technique not found');
    }

    const isSuperAdmin = await this.roleService.isSuperAdmin(userEmail);
    if (isSuperAdmin) {
      const data = await this.techniqueModel.deleteOne({ _id });
      return Boolean(data.deletedCount);
    } else {
      throw new ForbiddenError(
        'You do not have permission to delete this technique',
      );
    }
  }

  async list(filters: TechniqueFilterInput) {
    return paginateWithFilters(this.techniqueModel, filters);
  }

  async update(
    input: UpdateTechniqueInput,
    _id: MongooseSchema.Types.ObjectId,
  ) {
    const technique = await this.getById(_id, ['name']);

    if (!technique) {
      throw new ResourceNotFoundError('Technique not found');
    }

    return this.techniqueModel.findByIdAndUpdate(_id, input, {
      new: true,
    });
  }

  async countDocuments() {
    return this.techniqueModel.countDocuments();
  }

  async getBySlug(slug: string) {
    return this.techniqueModel.findOne({ slug }).exec();
  }

  async getByIds(ids: string[]) {
    return this.techniqueModel.find({ _id: { $in: ids } }).exec();
  }
}
