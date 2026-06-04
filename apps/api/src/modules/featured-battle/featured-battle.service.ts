import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { ResourceNotFoundError } from 'src/types/errors';
import { Battle, BattleDocument } from '../battle/battle.model';
import { SetFeaturedBattleInput } from './featured-battle.input';
import {
  FeaturedBattle,
  FeaturedBattleDocument,
} from './featured-battle.model';
import { currentMonthYear, isValidMonthYear } from './featured-battle.utils';

@Injectable()
export class FeaturedBattleService {
  constructor(
    @InjectModel(FeaturedBattle.name)
    private featuredBattleModel: Model<FeaturedBattleDocument>,
    @InjectModel(Battle.name)
    private battleModel: Model<BattleDocument>,
  ) {}

  async list(): Promise<FeaturedBattleDocument[]> {
    return this.featuredBattleModel.find().sort({ monthYear: -1 }).exec();
  }

  async getByMonthYear(
    monthYear?: string,
  ): Promise<FeaturedBattleDocument | null> {
    const key = monthYear?.trim() || currentMonthYear();
    if (!isValidMonthYear(key)) {
      return null;
    }
    return this.featuredBattleModel.findOne({ monthYear: key }).exec();
  }

  async setFeaturedBattle(
    input: SetFeaturedBattleInput,
    userId: string,
  ): Promise<FeaturedBattleDocument> {
    const battle = await this.battleModel.findById(input.battleId).exec();
    if (!battle) {
      throw new ResourceNotFoundError('Battle not found');
    }

    if (!input.battleId.startsWith(PREFIXES.battle)) {
      throw new ResourceNotFoundError('Invalid battle ID');
    }

    const doc = await this.featuredBattleModel
      .findOneAndUpdate(
        { monthYear: input.monthYear },
        {
          battle: input.battleId,
          updatedBy: userId,
          $setOnInsert: { createdBy: userId },
        },
        { upsert: true, new: true },
      )
      .exec();

    return doc!;
  }

  async delete(_id: string): Promise<boolean> {
    const result = await this.featuredBattleModel.deleteOne({ _id }).exec();
    return result.deletedCount > 0;
  }
}
