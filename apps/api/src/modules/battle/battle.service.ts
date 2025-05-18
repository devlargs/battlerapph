import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Schema as MongooseSchema } from 'mongoose';
import { ValidationError } from 'src/types/errors';

import { PREFIXES } from 'src/constants/prefixes';
import { FilterInput } from 'src/types';
import { UploadResult } from 'src/types/upload.type';
import { createUniqueDocument } from 'src/utils/createUniqueDocument';
import { getYoutubeThumbnail } from 'src/utils/getYoutubeThumbnail';
import { paginateList } from 'src/utils/paginateList';
import { S3Service } from '../s3/s3.service';
import { BattleType } from './battle.enum';
import { CreateBattleInput, UpdateBattleInput } from './battle.input';
import { Battle, BattleDocument } from './battle.model';
import { BattleConnection } from './battle.resolver';

@Injectable()
export class BattleService {
  constructor(
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
    private s3Service: S3Service,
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

    if (input.promo && input.winners.length > 0) {
      throw new ValidationError('Promo battles cannot have winners');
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

    if (input.youtubeVideoUrls.length > 0) {
      input.youtubeVideoUrls.forEach((url) => {
        if (!url.startsWith('https://www.youtube.com/watch?v=')) {
          throw new ValidationError('Invalid YouTube video URL');
        }
      });
    }
  }

  async create(input: CreateBattleInput, session?: ClientSession) {
    this.validateInput(input);

    const firstYoutubeVideo = input.youtubeVideoUrls[0];
    const youtubeVideoId = firstYoutubeVideo.split('v=')[1];
    const thumbnail = getYoutubeThumbnail(youtubeVideoId);

    const uploadResult: UploadResult | null =
      await this.s3Service.uploadFileFromUrl(thumbnail, 'battle', input.name);

    const battle = await createUniqueDocument<
      BattleDocument,
      CreateBattleInput
    >(
      this.battleModel,
      { ...input, ...uploadResult },
      'name',
      async () => {
        if (uploadResult.image) {
          await this.s3Service.deleteFile('battle', uploadResult.image);
        }
      },
      session,
    );

    return battle;
  }

  getById(
    _id: MongooseSchema.Types.ObjectId,
    select?: string[],
    session?: ClientSession,
  ) {
    return this.battleModel
      .findById(_id)
      .select(select || '')
      .session(session)
      .exec();
  }

  delete(_id: MongooseSchema.Types.ObjectId, session?: ClientSession) {
    return this.battleModel.deleteOne({ _id }).session(session);
  }

  list(filters: FilterInput): Promise<BattleConnection> {
    return paginateList(filters, this.battleModel);
  }

  update(
    input: UpdateBattleInput,
    _id: MongooseSchema.Types.ObjectId,
    session?: ClientSession,
  ) {
    this.validateInput(input);

    return this.battleModel.findOneAndUpdate(
      { _id },
      { ...input },
      { new: true, session },
    );
  }

  updateVerse(
    verse: string,
    _id: MongooseSchema.Types.ObjectId,
    session?: ClientSession,
  ) {
    return this.battleModel
      .findOneAndUpdate({ _id }, { verse }, { new: true, session })
      .exec();
  }

  async emceeHasBattle(emcees: MongooseSchema.Types.ObjectId) {
    const hasBattle = await this.battleModel.find({ emcees }).countDocuments();
    return Boolean(hasBattle);
  }

  async eventHasBattle(event: string) {
    const isInBattle = await this.battleModel.find({ event }).countDocuments();
    return Boolean(isInBattle);
  }

  async getBattlesByEmcee(emcees: string) {
    return this.battleModel.find({ emcees });
  }

  async getBattlesByEvent(event: string) {
    return this.battleModel.find({ event });
  }
}
