import {
  Args,
  Context,
  Mutation,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { Inject, UseGuards } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Connection } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import {
  FileOperationError,
  ForbiddenError,
  ValidationError,
} from 'src/types/errors';
import { getYoutubeThumbnail } from 'src/utils/getYoutubeThumbnail';
import { getYoutubeThumbnailFile } from 'src/utils/getYoutubeThumbnailFile';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { CreateBattleRecordInput } from '../battle-record/battle-record.input';
import { BattleRecordService } from '../battle-record/battle-record.service';
import { Emcee } from '../emcee/emcee.model';
import { Event } from '../event/event.model';
import { EventService } from '../event/event.service';
import { FileUploadController } from '../file-upload/file-upload.controller';
import { FileUploadService } from '../file-upload/file-upload.service';
import { User } from '../user/user.model';
import { VerseService } from '../verse/verse.service';
import { CreateBattleInput, UpdateBattleInput } from './battle.input';
import { Battle, BattleDocument } from './battle.model';
import { BattleService } from './battle.service';

@ObjectType()
export class BattleEdge extends EdgeType(Battle) {}

@ObjectType()
export class BattleConnection extends ConnectionType(BattleEdge) {}

@Resolver(() => Battle)
export class BattleResolver {
  constructor(
    private battleService: BattleService,
    private fileUploadController: FileUploadController,
    private fileUploadService: FileUploadService,
    private battleRecordService: BattleRecordService,
    private eventService: EventService,
    private verseService: VerseService,
    @Inject(getConnectionToken()) private connection: Connection,
  ) {}

  @Query(() => Battle)
  async battle(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.battleService.getById(_id);
  }

  @Query(() => BattleConnection)
  async battles(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return this.battleService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Battle)
  async createBattle(
    @Args('input') input: CreateBattleInput,
    @Context() ctx: GraphQLContext,
  ) {
    if (input.youtubeVideoUrls.length > 0) {
      input.youtubeVideoUrls.forEach((url) => {
        if (!url.startsWith('https://www.youtube.com/watch?v=')) {
          throw new ValidationError('Invalid YouTube video URL');
        }
      });
    }

    const firstYoutubeVideo = input.youtubeVideoUrls[0];
    const youtubeVideoId = firstYoutubeVideo.split('v=')[1];
    const thumbnail = getYoutubeThumbnail(youtubeVideoId);
    const file = await getYoutubeThumbnailFile(thumbnail);

    let uploadResult;
    try {
      uploadResult = await this.fileUploadController.uploadFile(
        file,
        'multipart/form-data',
        'battle',
        input.name,
      );
    } catch (error) {
      throw new FileOperationError(
        `Failed to upload battle thumbnail: ${error.message}`,
      );
    }

    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const verseId = generatePrefixedId(PREFIXES.verse);

      const battle = await this.battleService.create(
        {
          ...input,
          createdBy: ctx.req.user.id,
          image: uploadResult.image,
          imageBlurHash: uploadResult.imageBlurHash,
          verse: verseId,
        },
        session,
      );

      await this.verseService.create(
        {
          _id: verseId,
          verse: null,
          createdBy: ctx.req.user.id,
          battle: battle._id as string,
        },
        session,
      );

      // Create battle records for each emcee
      if (!input.promo && input.winners) {
        const event = await this.eventService.getById(input.event, ['league']);

        if (!event) {
          throw new ValidationError('Event not found');
        }

        const battleRecords: CreateBattleRecordInput[] = input.emcees.map(
          (emceeId) => ({
            participantId: emceeId,
            battleId: battle._id.toString(),
            leagueId: event.league.toString(),
            battleType: input.type,
            winner: input.winners.includes(emceeId),
            promo: input.promo,
          }),
        );

        await this.battleRecordService.createMany(battleRecords, session);
      }

      await session.commitTransaction();
      return battle;
    } catch (error) {
      await session.abortTransaction();
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new ValidationError(`Failed to create battle: ${error.message}`);
    } finally {
      session.endSession();
    }
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteBattle(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    if (ctx.req.user.role !== 'superadmin') {
      throw new ForbiddenError(
        'You do not have permission to delete this battle',
      );
    }

    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const battle = await this.battleService.getById(
        _id,
        ['image', 'verse'],
        session,
      );
      if (!battle) {
        throw new ValidationError('Battle not found');
      }

      if (battle.image) {
        const imageUrl = battle.image;
        const filename = imageUrl.split('/').pop();

        if (filename) {
          try {
            await this.fileUploadService.deleteFile('battle', filename);
          } catch (error) {
            throw new FileOperationError(
              `Failed to delete image from S3: ${error.message}`,
            );
          }
        }
      }

      // Delete associated verse
      if (battle.verse) {
        await this.verseService.delete(battle.verse, session);
      }

      // Delete associated battle records
      await this.battleRecordService.deleteByBattleId(_id.toString(), session);

      const data = await this.battleService.delete(_id, session);
      if (!data.deletedCount) {
        throw new ValidationError('Failed to delete battle');
      }

      await session.commitTransaction();
      return true;
    } catch (error) {
      await session.abortTransaction();
      if (
        error instanceof ValidationError ||
        error instanceof FileOperationError
      ) {
        throw error;
      }
      throw new ValidationError(`Failed to delete battle: ${error.message}`);
    } finally {
      session.endSession();
    }
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Battle)
  async updateBattle(
    @Args('input') input: UpdateBattleInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const existingBattle = await this.battleService.getById(
        id,
        ['image', 'name', 'emcees', 'winners', 'type', 'promo', 'event'],
        session,
      );

      if (!existingBattle) {
        throw new ValidationError('Battle not found');
      }

      if (input.youtubeVideoUrls && input.youtubeVideoUrls.length > 0) {
        input.youtubeVideoUrls.forEach((url) => {
          if (!url.startsWith('https://www.youtube.com/watch?v=')) {
            throw new ValidationError('Invalid YouTube video URL');
          }
        });

        const firstYoutubeVideo = input.youtubeVideoUrls[0];
        const youtubeVideoId = firstYoutubeVideo.split('v=')[1];
        const thumbnail = getYoutubeThumbnail(youtubeVideoId);
        const file = await getYoutubeThumbnailFile(thumbnail);

        if (existingBattle.image) {
          const imageUrl = existingBattle.image;
          const filename = imageUrl.split('/').pop();

          if (filename) {
            try {
              await this.fileUploadService.deleteFile('battle', filename);
            } catch (error) {
              throw new FileOperationError(
                `Failed to delete old image from S3: ${error.message}`,
              );
            }
          }
        }

        let uploadResult;
        try {
          uploadResult = await this.fileUploadController.uploadFile(
            file,
            'multipart/form-data',
            'battle',
            input.name || existingBattle.name,
          );
        } catch (error) {
          throw new FileOperationError(
            `Failed to upload new battle thumbnail: ${error.message}`,
          );
        }

        input.image = uploadResult.image;
        input.imageBlurHash = uploadResult.imageBlurHash;
      }

      const updatedBattle = await this.battleService.update(
        { ...input, updatedBy: ctx.req.user.id },
        id,
        session,
      );

      if (!updatedBattle) {
        throw new ValidationError('Failed to update battle');
      }

      // Update battle records if winners or emcees changed
      if (
        !input.promo &&
        (input.winners || input.emcees) &&
        (JSON.stringify(input.winners) !==
          JSON.stringify(existingBattle.winners) ||
          JSON.stringify(input.emcees) !==
            JSON.stringify(existingBattle.emcees))
      ) {
        // Delete existing battle records
        await this.battleRecordService.deleteByBattleId(id.toString(), session);

        // Get the event to get the league ID
        const event = await this.eventService.getById(
          input.event || existingBattle.event.toString(),
        );
        if (!event) {
          throw new ValidationError('Event not found');
        }

        // Create new battle records
        const battleRecords: CreateBattleRecordInput[] = (
          input.emcees || existingBattle.emcees
        ).map((emceeId) => ({
          participantId: emceeId,
          battleId: id.toString(),
          leagueId: event.league.toString(),
          battleType: input.type || existingBattle.type,
          winner: (input.winners || existingBattle.winners).includes(emceeId),
          promo: input.promo || existingBattle.promo,
        }));

        await this.battleRecordService.createMany(battleRecords, session);
      }

      await session.commitTransaction();
      return updatedBattle;
    } catch (error) {
      await session.abortTransaction();
      if (
        error instanceof ValidationError ||
        error instanceof FileOperationError
      ) {
        throw error;
      }
      throw new ValidationError(`Failed to update battle: ${error.message}`);
    } finally {
      session.endSession();
    }
  }

  @ResolveField(() => User)
  async createdBy(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'createdBy', model: User.name });
    return battle.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'updatedBy', model: User.name });
    return battle.updatedBy ?? null;
  }

  @ResolveField(() => [Emcee])
  async emcees(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'emcees', model: Emcee.name });
    return battle.emcees;
  }

  @ResolveField(() => [Emcee], { nullable: true })
  async winners(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'winners', model: Emcee.name });
    return battle.winners;
  }

  @ResolveField(() => Event)
  async event(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'event', model: Event.name });
    return battle.event;
  }
}
