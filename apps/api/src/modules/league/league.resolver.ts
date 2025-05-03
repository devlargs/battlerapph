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
  ResourceInUseError,
} from 'src/types/errors';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { EventService } from '../event/event.service';
import { FileUploadService } from '../file-upload/file-upload.service';
import { User } from '../user/user.model';
import { CreateLeagueInput, UpdateLeagueInput } from './league.input';
import { League, LeagueDocument } from './league.model';
import { LeagueService } from './league.service';

@ObjectType()
export class LeagueEdge extends EdgeType(League) {}

@ObjectType()
export class LeagueConnection extends ConnectionType(LeagueEdge) {}

@Resolver(() => League)
export class LeagueResolver {
  constructor(
    private readonly leagueService: LeagueService,
    private readonly fileUploadService: FileUploadService,
    private readonly eventService: EventService,
  ) {}

  @Query(() => League)
  async league(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.leagueService.getById(_id);
  }

  @Query(() => LeagueConnection)
  async leagues(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return this.leagueService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => League)
  async createLeague(
    @Args('input') input: CreateLeagueInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.leagueService.create({ ...input, createdBy: ctx.req.user.id });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteLeague(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    if (ctx.req.user.role === 'superadmin') {
      const league = await this.leagueService.getById(_id);

      const events = await this.eventService.list({
        queryField: 'league',
        searchText: _id.toString(),
      });
      if (events.edges.length > 0) {
        throw new ResourceInUseError(
          'Cannot delete league as it is being referenced by one or more events',
        );
      }

      if (league?.image) {
        const imageUrl = league.image;
        const filename = imageUrl.split('/').pop();

        if (filename) {
          try {
            await this.fileUploadService.deleteFile('league', filename);
          } catch (error) {
            throw new FileOperationError(
              `Failed to delete image from S3: ${error.message}`,
            );
          }
        }
      }

      const data = await this.leagueService.delete(_id);
      return Boolean(data.deletedCount);
    }

    throw new ForbiddenError(
      'You do not have permission to delete this league',
    );
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => League)
  async updateLeague(
    @Args('input') input: UpdateLeagueInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const currentLeague = await this.leagueService.getById(id);

    if (
      currentLeague?.image &&
      (input.image === null || input.image !== currentLeague.image)
    ) {
      const imageUrl = currentLeague.image;
      const filename = imageUrl.split('/').pop();

      if (filename) {
        try {
          await this.fileUploadService.deleteFile('league', filename);
        } catch (error) {
          throw new FileOperationError(
            `Failed to delete old image from S3: ${error.message}`,
          );
        }
      }
    }

    return this.leagueService.update(
      { ...input, updatedBy: ctx.req.user.id },
      id,
    );
  }

  @ResolveField(() => User)
  async createdBy(@Parent() league: LeagueDocument) {
    await league.populate({ path: 'createdBy', model: User.name });
    return league.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() league: LeagueDocument) {
    await league.populate({ path: 'updatedBy', model: User.name });
    return league.updatedBy ?? null;
  }
}
