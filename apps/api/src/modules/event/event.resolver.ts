import { UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { createImageResolver } from 'src/mixins/image-resolver.mixin';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { League } from '../league/league.model';
import { Location } from '../location/location.model';
import { User } from '../user/user.model';
import {
  CreateEventInput,
  EventFilterInput,
  UpdateEventInput,
} from './event.input';
import { Event, EventDocument, EventSelect } from './event.model';
import { EventService } from './event.service';

@ObjectType()
export class EventEdge extends EdgeType(Event) {}

@ObjectType()
export class EventConnection extends ConnectionType(EventEdge) {}

@Resolver(() => Event)
export class EventResolver {
  constructor(
    private eventService: EventService,
    private readonly configService: ConfigService,
  ) {}

  @Query(() => Event)
  event(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.eventService.getById(_id.toString());
  }

  @Query(() => EventConnection)
  events(@Args('filters', { nullable: true }) filters?: EventFilterInput) {
    return this.eventService.list(filters);
  }

  @Query(() => [EventSelect])
  getAllEvents() {
    return this.eventService.getAllEvents();
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Event)
  createEvent(
    @Args('input') input: CreateEventInput,
    @Context() ctx: GraphQLContext,
  ) {
    const createdBy = ctx.req.user.id;
    return this.eventService.create({ ...input, createdBy });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteEvent(
    @Args('id', { type: () => String }) _id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.eventService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Event)
  updateEvent(
    @Args('input') input: UpdateEventInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = input.updatedBy ?? ctx.req.user.id;
    return this.eventService.update({ ...input, updatedBy }, id);
  }

  @Query(() => Event)
  getEventBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.eventService.getEventBySlug(slug);
  }

  @ResolveField(() => Location)
  async location(@Parent() event: EventDocument) {
    await event.populate({ path: 'location', model: Location.name });
    return event.location ?? null;
  }

  @ResolveField(() => League)
  async league(@Parent() event: EventDocument) {
    await event.populate({ path: 'league', model: League.name });
    return event.league ?? null;
  }

  @ResolveField(() => User)
  async createdBy(@Parent() event: EventDocument) {
    await event.populate({ path: 'createdBy', model: User.name });
    return event.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() event: EventDocument) {
    await event.populate({ path: 'updatedBy', model: User.name });
    return event.updatedBy ?? null;
  }

  // CUSTOM QUERIES
  @Query(() => [Event])
  getEventByLocation(
    @Args('locationId', { type: () => String }) locationId: string,
  ) {
    return this.eventService.getEventByLocation(locationId);
  }

  @Query(() => EventConnection)
  getEventByLeague(
    @Args('leagueId', { type: () => String }) leagueId: string,
    @Args('filters', { nullable: true }) filters?: EventFilterInput,
  ) {
    return this.eventService.getEventByLeague(leagueId, filters);
  }

  @ResolveField(() => String, { nullable: true })
  image(@Parent() event: EventDocument) {
    return createImageResolver(this.configService).call(this, event);
  }

  @ResolveField(() => Boolean)
  isComplete(@Parent() event: EventDocument) {
    return event.isComplete ?? false;
  }
}
