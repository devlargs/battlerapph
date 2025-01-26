import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import {
  CreateLeagueInput,
  ListLeagueInput,
  UpdateLeagueInput,
} from './league.input';
import { League, LeagueDocument } from './league.model';

@Injectable()
export class LeagueService {
  constructor(
    @InjectModel(League.name) private leagueModel: Model<LeagueDocument>,
  ) {}

  async create(input: CreateLeagueInput) {
    return createUniqueDocument(this.leagueModel, input, 'name');
  }

  getById(_id: MongooseSchema.Types.ObjectId) {
    return this.leagueModel.findById(_id).exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.leagueModel.deleteOne({ _id });
  }

  list(filters: ListLeagueInput) {
    return this.leagueModel.find({ ...filters }).sort({ name: 'ascending' });
  }

  update(input: UpdateLeagueInput, _id: MongooseSchema.Types.ObjectId) {
    return this.leagueModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }
}
