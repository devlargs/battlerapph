import { Args, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { UseGuards } from '@nestjs/common';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { CreateBattleInput, UpdateBattleInput } from './battle.input';
import { Battle } from './battle.model';
import { BattleService } from './battle.service';

@ObjectType()
export class BattleEdge extends EdgeType(Battle) {}

@ObjectType()
export class BattleConnection extends ConnectionType(BattleEdge) {}

@Resolver(() => Battle)
export class BattleResolver {
  constructor(private battleService: BattleService) {}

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
  async createBattle(@Args('input') input: CreateBattleInput) {
    return this.battleService.create(input);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteBattle(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    this.battleService.delete(_id);
    return true;
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Battle)
  async updateBattle(
    @Args('input') input: UpdateBattleInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.battleService.update(input, id);
  }
}
