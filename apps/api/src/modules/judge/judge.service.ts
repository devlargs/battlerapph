import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import { ResourceNotFoundError } from 'src/types/errors';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateWithFilters } from 'src/utils/paginateWithFilters';
import {
  CreateJudgeInput,
  JudgeFilterInput,
  UpdateJudgeInput,
} from './judge.input';
import { Judge, JudgeDocument } from './judge.model';

@Injectable()
export class JudgeService {
  constructor(
    @InjectModel(Judge.name) private judgeModel: Model<JudgeDocument>,
  ) {}

  async create(
    input: CreateJudgeInput & { createdBy: string },
    session?: ClientSession,
  ) {
    return createUniqueDocument(
      this.judgeModel,
      input,
      'name',
      undefined,
      session,
    );
  }

  getById(_id: string, select?: string[]) {
    return this.judgeModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  async update(input: UpdateJudgeInput, _id: string) {
    const judge = await this.getById(_id, ['name']);
    if (!judge) {
      throw new ResourceNotFoundError('Judge not found');
    }
    return this.judgeModel.findByIdAndUpdate(
      _id,
      {
        ...input,
      },
      { new: true },
    );
  }

  async list(filters: JudgeFilterInput) {
    return paginateWithFilters(this.judgeModel, filters);
  }

  async getByIds(ids: string[]) {
    return this.judgeModel.find({ _id: { $in: ids } }).exec();
  }
}
