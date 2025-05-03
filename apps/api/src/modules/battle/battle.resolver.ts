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

import { UseGuards } from '@nestjs/common';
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
import { Emcee } from '../emcee/emcee.model';
import { FileUploadController } from '../file-upload/file-upload.controller';
import { FileUploadService } from '../file-upload/file-upload.service';
import { League } from '../league/league.model';
import { User } from '../user/user.model';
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

    const uploadResult = await this.fileUploadController.uploadFile(
      file,
      'multipart/form-data',
      'battle',
      input.name,
    );

    return this.battleService.create({
      ...input,
      createdBy: ctx.req.user.id,
      image: uploadResult.image,
      imageBlurHash: uploadResult.imageBlurHash,
    });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteBattle(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    if (ctx.req.user.role === 'superadmin') {
      const battle = await this.battleService.getById(_id, ['image']);

      if (battle?.image) {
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

      const data = await this.battleService.delete(_id);
      return Boolean(data.deletedCount);
    }
    throw new ForbiddenError(
      'You do not have permission to delete this battle',
    );
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Battle)
  async updateBattle(
    @Args('input') input: UpdateBattleInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const existingBattle = await this.battleService.getById(id, [
      'image',
      'youtubeVideoUrls',
    ]);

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

      if (existingBattle?.image) {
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

      const uploadResult = await this.fileUploadController.uploadFile(
        file,
        'multipart/form-data',
        'battle',
        input.name || existingBattle.name,
      );

      input.image = uploadResult.image;
      input.imageBlurHash = uploadResult.imageBlurHash;
    }

    return this.battleService.update(
      { ...input, updatedBy: ctx.req.user.id },
      id,
    );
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

  @ResolveField(() => League)
  async league(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'league', model: League.name });
    return battle.league;
  }

  @ResolveField(() => Event)
  async event(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'event', model: Event.name });
    return battle.event;
  }
}
