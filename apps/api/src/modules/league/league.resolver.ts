import { Args, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { UseGuards } from '@nestjs/common';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { CreateLeagueInput, UpdateLeagueInput } from './league.input';
import { League } from './league.model';
import { LeagueService } from './league.service';

@ObjectType()
export class LeagueEdge extends EdgeType(League) {}

@ObjectType()
export class LeagueConnection extends ConnectionType(LeagueEdge) {}

@Resolver(() => League)
export class LeagueResolver {
  constructor(private leagueService: LeagueService) {}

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
  async createLeague(@Args('input') input: CreateLeagueInput) {
    return this.leagueService.create(input);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteLeague(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    // TODO - Implement Soft Delete only
    // if dev, delete, if prod, soft delete
    const data = await this.leagueService.delete(_id);
    return Boolean(data.deletedCount);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => League)
  async updateLeague(
    @Args('input') input: UpdateLeagueInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.leagueService.update(input, id);
  }
}
