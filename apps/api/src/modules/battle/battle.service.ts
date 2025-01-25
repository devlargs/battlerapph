import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { Battle, BattleDocument } from './battle.model';
import {
  CreateBattleInput,
  ListBattleInput,
  UpdateBattleInput,
} from './battle.input';

@Injectable()
export class BattleService {
  constructor(
    @InjectModel(Battle.name) private BattleModel: Model<BattleDocument>,
  ) {}

  async create(input: CreateBattleInput) {
    const isExisting = await this.BattleModel.find({
      alias: { $regex: input.title, $options: 'i' },
    });

    console.log(input);

    if (!isExisting.length) {
      const response = new this.BattleModel(input);
      return response.save();
    }

    throw new HttpException(
      `${input.title} is already existing`,
      HttpStatus.EXPECTATION_FAILED,
    );
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.BattleModel.findById(_id).exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.BattleModel.deleteOne({ _id });
  }

  list(filters: ListBattleInput) {
    return this.BattleModel.find({ ...filters }).sort({ name: 'ascending' });
  }

  update(input: UpdateBattleInput, _id: MongooseSchema.Types.ObjectId) {
    return this.BattleModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
