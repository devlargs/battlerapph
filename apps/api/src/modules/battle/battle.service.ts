import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { Battle, BattleDocument } from './battle.model';
import {
  CreateBattleInput,
  ListBattleInput,
  UpdateBattleInput,
} from './battle.input';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';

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

  list(filters: ListBattleInput) {
    return this.battleModel.find({ ...filters }).sort({ name: 'ascending' });
  }

  update(input: UpdateBattleInput, _id: MongooseSchema.Types.ObjectId) {
    return this.battleModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
