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
import { ForbiddenError } from 'src/types/errors';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { Emcee } from '../emcee/emcee.model';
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
  async createBattle(
    @Args('input') input: CreateBattleInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.create({ ...input, createdBy: ctx.req.user.id });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteBattle(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    if (ctx.req.user.role === 'superadmin') {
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
