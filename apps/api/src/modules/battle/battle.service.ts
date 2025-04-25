import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { CreateBattleInput, UpdateBattleInput } from './battle.input';
import { Battle, BattleDocument } from './battle.model';
import { BattleConnection } from './battle.resolver';

@Injectable()
export class BattleService {
  constructor(
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
  ) {}

  async create(input: CreateBattleInput) {
    return createUniqueDocument(this.battleModel, input, 'name');
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.battleModel.findById(_id).exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.battleModel.deleteOne({ _id });
  }

  list(filters: FilterInput): Promise<BattleConnection> {
    return paginateList(filters, this.battleModel);
  }

  update(input: UpdateBattleInput, _id: MongooseSchema.Types.ObjectId) {
    return this.battleModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
