import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { Battle } from './battle.model';
import { BattleService } from './battle.service';
import {
  CreateBattleInput,
  ListBattleInput,
  UpdateBattleInput,
} from './battle.input';

@Resolver(() => Battle)
export class BattleResolver {
  constructor(private BattleService: BattleService) {}

  @Query(() => Battle)
  async battle(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.BattleService.getById(_id);
  }

  @Query(() => [Battle])
  async battles(
    @Args('filters', { nullable: true }) filters?: ListBattleInput,
  ) {
    return this.BattleService.list(filters);
  }

  @Mutation(() => Battle)
  async createBattle(@Args('input') input: CreateBattleInput) {
    return this.BattleService.create(input);
  }

  @Mutation(() => Boolean)
  async deleteBattle(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    this.BattleService.delete(_id);
    return true;
  }

  @Mutation(() => Battle)
  async updateBattle(
    @Args('input') input: UpdateBattleInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.BattleService.update(input, id);
  }
}
