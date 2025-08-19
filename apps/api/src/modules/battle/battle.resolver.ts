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

import { UseGuards } from '@nestjs/common';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { Emcee } from '../emcee/emcee.model';
import { Event } from '../event/event.model';
import { User } from '../user/user.model';
import { VerseStatus } from './battle.enum';
import {
  BattleFilterInput,
  CreateBattleInput,
  UpdateBattleInput,
} from './battle.input';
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
  async battle(@Args('_id', { type: () => String }) _id: string) {
    return this.battleService.getById(_id);
  }

  @Query(() => BattleConnection)
  battles(@Args('filters', { nullable: true }) filters?: BattleFilterInput) {
    return this.battleService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Battle)
  createBattle(
    @Args('input') input: CreateBattleInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.create(input, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteBattle(
    @Args('id', { type: () => String }) _id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Battle)
  updateBattle(
    @Args('input') input: UpdateBattleInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.update(input, id, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  updateBattleStatus(
    @Args('id', { type: () => String }) id: string,
    @Args('status', { type: () => VerseStatus }) status: VerseStatus,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.updateStatus(id, status, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  updateBattleVerse(
    @Args('id', { type: () => String }) id: string,
    @Args('verse', { type: () => String }) verse: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.updateVerse(id, verse, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  generateVerse(
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.battleService.generateVerse(
      id,
      ctx.req.user.email,
      ctx.req.user.id,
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

  @ResolveField(() => Event)
  async event(@Parent() battle: BattleDocument) {
    await battle.populate({ path: 'event', model: Event.name });
    return battle.event;
  }

  @Query(() => Battle)
  async getBattleBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.battleService.getBattleBySlug(slug);
  }

  // CUSTOM QUERIES
  @Query(() => [Battle])
  async getEmceeBattles(
    @Args('emceeId', { type: () => String }) emceeId: string,
  ) {
    return this.battleService.getBattlesByEmcee(emceeId);
  }

  @Query(() => [Battle])
  async getEventBattles(
    @Args('eventId', { type: () => String }) eventId: string,
  ) {
    return this.battleService.getBattlesByEvent(eventId);
  }
}
