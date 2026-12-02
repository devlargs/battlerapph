import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Battle, BattleDocument } from '../../modules/battle/battle.model';
import { Emcee, EmceeDocument } from '../../modules/emcee/emcee.model';
import { Event, EventDocument } from '../../modules/event/event.model';
import { League, LeagueDocument } from '../../modules/league/league.model';
import {
  Location,
  LocationDocument,
} from '../../modules/location/location.model';
import { AllStatsResponse, CompletenessCount } from './stats.types';

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Emcee.name)
    private readonly emceeModel: Model<EmceeDocument>,
    @InjectModel(League.name)
    private readonly leagueModel: Model<LeagueDocument>,
    @InjectModel(Location.name)
    private readonly locationModel: Model<LocationDocument>,
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
    @InjectModel(Battle.name)
    private readonly battleModel: Model<BattleDocument>,
  ) {}

  async getAllStats(): Promise<AllStatsResponse> {
    const [em, lg, lc, ev, bt, vr] = await Promise.all([
      this.count(this.emceeModel, 'isComplete'),
      this.count(this.leagueModel, 'isComplete'),
      this.count(this.locationModel, 'isComplete'),
      this.count(this.eventModel, 'isComplete'),
      this.count(this.battleModel, 'isComplete'),
      this.count(this.battleModel, 'verseIsComplete'),
    ]);

    return { em, lg, lc, ev, bt, vr };
  }

  /**
   * Counts documents split by a boolean completeness flag. Anything that is
   * not explicitly `true` (missing field included) counts as incomplete.
   */
  private async count(
    model: Model<any>,
    field: string,
  ): Promise<CompletenessCount> {
    const [total, complete] = await Promise.all([
      model.countDocuments(),
      model.countDocuments({ [field]: true }),
    ]);

    return { c: complete, i: total - complete };
  }
}
