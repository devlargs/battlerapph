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
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { EventService } from '../event/event.service';
import { S3Service } from '../s3/s3.service';
import { User } from '../user/user.model';
import { CreateLeagueInput, UpdateLeagueInput } from './league.input';
import { League, LeagueDocument, LeagueSelect } from './league.model';
import { LeagueService } from './league.service';

@ObjectType()
export class LeagueEdge extends EdgeType(League) {}

@ObjectType()
export class LeagueConnection extends ConnectionType(LeagueEdge) {}

@Resolver(() => League)
export class LeagueResolver {
  constructor(
    private readonly leagueService: LeagueService,
    private readonly eventService: EventService,
    private readonly s3Service: S3Service,
  ) {}

  @Query(() => League)
  league(@Args('_id', { type: () => String }) _id: string) {
    return this.leagueService.getById(_id);
  }

  @Query(() => LeagueConnection)
  leagues(@Args('filters', { nullable: true }) filters?: FilterInput) {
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
    return this.leagueService.delete(_id, ctx.req.user.role);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => League)
  updateLeague(
    @Args('input') input: UpdateLeagueInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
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

  @Query(() => [LeagueSelect])
  getAllLeagues() {
    const leagues = this.leagueService.getAllLeagues();
    return leagues;
  }
}
