import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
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
  ) {}

  async create(input: CreateFounderInput): Promise<FounderDocument> {
    const founder = new this.founderModel(input);
    return founder.save();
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
    return this.founderModel.findOneAndUpdate({ _id: id }, input, {
      new: true,
    });
  }

  async delete(_id: string): Promise<boolean> {
    const { deletedCount } = await this.founderModel.deleteOne({ _id });
    return Boolean(deletedCount);
  }

  async getByIds(ids: string[]): Promise<FounderDocument[]> {
    return this.founderModel.find({ _id: { $in: ids } }).exec();
  }
}
