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
import { ConfigService } from '@nestjs/config';
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { createImageResolver } from 'src/mixins/image-resolver.mixin';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { Founder } from '../founder/founder.model';
import { User } from '../user/user.model';
import {
  CreateLeagueInput,
  LeagueFilterInput,
  UpdateLeagueInput,
} from './league.input';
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
    private readonly configService: ConfigService,
  ) {}

  @Query(() => League)
  league(@Args('_id', { type: () => String }) _id: string) {
    return this.leagueService.getById(_id);
  }

  @Query(() => LeagueConnection)
  leagues(@Args('filters', { nullable: true }) filters?: LeagueFilterInput) {
    return this.leagueService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => League)
  createLeague(
    @Args('input') input: CreateLeagueInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.leagueService.create({ ...input, createdBy: ctx.req.user.id });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteLeague(
    @Args('id', { type: () => String }) _id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.leagueService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => League)
  updateLeague(
    @Args('input') input: UpdateLeagueInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = input.updatedBy ?? ctx.req.user.id;
    return this.leagueService.update({ ...input, updatedBy }, id);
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

  @Query(() => League)
  getLeagueBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.leagueService.getBySlug(slug);
  }

  @ResolveField(() => [Founder], { nullable: true })
  async founder(@Parent() league: LeagueDocument) {
    await league.populate({ path: 'founder', model: Founder.name });
    return league.founder ?? [];
  }

  @ResolveField(() => String, { nullable: true })
  image(@Parent() league: LeagueDocument) {
    return createImageResolver(this.configService).call(this, league);
  }

  @ResolveField(() => Boolean)
  isComplete(@Parent() league: LeagueDocument) {
    return league.isComplete ?? false;
  }
}
