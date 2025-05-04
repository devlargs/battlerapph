import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema } from 'mongoose';
import { ValidationError } from 'src/types/errors';

import { PREFIXES } from 'src/constants/prefixes';
import { FilterInput } from 'src/types';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { paginateList } from 'src/utils/paginateList';
import { BattleRecordService } from '../battle-record/battle-record.service';
import { BattleType } from './battle.enum';
import { CreateBattleInput, UpdateBattleInput } from './battle.input';
import { Battle, BattleDocument } from './battle.model';
import { BattleConnection } from './battle.resolver';

@Injectable()
export class BattleService {
  constructor(
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
    private battleRecordService: BattleRecordService,
  ) {}

  private validateInput(input: CreateBattleInput | UpdateBattleInput) {
    if (!input.promo && (!input.winners || input.winners.length === 0)) {
      throw new ValidationError(
        'Winners must be provided when promo is not true',
      );
    }

    switch (input.type) {
      case BattleType.ONE_VS_ONE:
        if (input.emcees.length !== 2) {
          throw new ValidationError('1 on 1 battle must have exactly 2 emcees');
        }
        break;
      case BattleType.TWO_VS_TWO:
        if (input.emcees.length !== 4) {
          throw new ValidationError('2 on 2 battle must have exactly 4 emcees');
        }
        break;
      case BattleType.THREE_VS_THREE:
        if (input.emcees.length !== 6) {
          throw new ValidationError('3 on 3 battle must have exactly 6 emcees');
        }
        break;
      case BattleType.FIVE_VS_FIVE:
        if (input.emcees.length !== 10) {
          throw new ValidationError(
            '5 on 5 battle must have exactly 10 emcees',
          );
        }
        break;
      case BattleType.ROYAL_RUMBLE:
        if (input.emcees.length !== 5) {
          throw new ValidationError('Royal Rumble must have exactly 5 emcees');
        }
        break;
    }

    if (!input.promo && input.winners) {
      switch (input.type) {
        case BattleType.ONE_VS_ONE:
          if (input.winners.length !== 1) {
            throw new ValidationError(
              '1 on 1 battle must have exactly 1 winner',
            );
          }
          break;
        case BattleType.TWO_VS_TWO:
          if (input.winners.length !== 2) {
            throw new ValidationError(
              '2 on 2 battle must have exactly 2 winners',
            );
          }
          break;
        case BattleType.THREE_VS_THREE:
          if (input.winners.length !== 3) {
            throw new ValidationError(
              '3 on 3 battle must have exactly 3 winners',
            );
          }
          break;
        case BattleType.FIVE_VS_FIVE:
          if (input.winners.length !== 5) {
            throw new ValidationError(
              '5 on 5 battle must have exactly 5 winners',
            );
          }
          break;
        case BattleType.ROYAL_RUMBLE:
          if (input.winners.length !== 1) {
            throw new ValidationError(
              'Royal Rumble must have exactly 1 winner',
            );
          }
          break;
      }

      const invalidWinners = input.winners.filter(
        (winnerId) => !input.emcees.includes(winnerId),
      );
      if (invalidWinners.length > 0) {
        throw new ValidationError(
          `Invalid winners: ${invalidWinners.join(
            ', ',
          )}. All winners must be included in the emcees array`,
        );
      }
    }

    if (input.event && !input.event.startsWith(PREFIXES.event)) {
      throw new ValidationError(
        `Invalid event ID: ${input.event}. Event IDs must start with '${PREFIXES.event}'`,
      );
    }

    if (input.emcees && input.emcees.length > 0) {
      const invalidEmcee = input.emcees.find(
        (emceeId) => !emceeId.startsWith(PREFIXES.emcee),
      );
      if (invalidEmcee) {
        throw new ValidationError(
          `Invalid emcee ID: ${invalidEmcee}. Emcee IDs must start with '${PREFIXES.emcee}'`,
        );
      }
    }

    if (input.league && !input.league.startsWith(PREFIXES.league)) {
      throw new ValidationError(
        `Invalid league ID: ${input.league}. League IDs must start with '${PREFIXES.league}'`,
      );
    }
  }

  async create(input: CreateBattleInput) {
    this.validateInput(input);

    const battle = await createUniqueDocument<
      BattleDocument,
      CreateBattleInput
    >(this.battleModel, input, 'name');

    return battle;
  }

  getById(_id: MongooseSchema.Types.ObjectId, select?: string[]) {
    return this.battleModel
      .findById(_id)
      .select(select || '')
      .exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId) {
    return this.battleModel.deleteOne({ _id });
  }

  list(filters: FilterInput): Promise<BattleConnection> {
    return paginateList(filters, this.battleModel);
  }

  update(input: UpdateBattleInput, _id: MongooseSchema.Types.ObjectId) {
    this.validateInput(input);

    return this.battleModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true },
    );
  }

  isEmceeInBattle(emceeId: MongooseSchema.Types.ObjectId) {
    const isInBattle = this.battleModel
      .find({ emcees: emceeId })
      .countDocuments();
    return Boolean(isInBattle);
  }

  isBattleInEvent(eventId: MongooseSchema.Types.ObjectId) {
    const isInBattle = this.battleModel
      .find({ event: eventId })
      .countDocuments();
    return Boolean(isInBattle);
  }
}
