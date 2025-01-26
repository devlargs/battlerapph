import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';

import { League, LeagueDocument } from './league.model';
import {
  CreateLeagueInput,
  ListLeagueInput,
  UpdateLeagueInput,
} from './league.input';

@Injectable()
export class LeagueService {
  constructor(
    @InjectModel(League.name) private leagueModel: Model<LeagueDocument>,
  ) {}

  async create(input: CreateLeagueInput) {
    const isExisting = await this.leagueModel.find({
      name: { $regex: input.name, $options: 'i' },
    });

    if (!isExisting.length) {
      const response = new this.leagueModel(input);
      return response.save();
    }

    throw new HttpException(
      `${input.name} is already existing`,
      HttpStatus.EXPECTATION_FAILED,
    );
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
