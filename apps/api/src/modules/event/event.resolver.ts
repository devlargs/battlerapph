import {
  Args,
  Context,
  Field,
  Mutation,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types/filter.type';

import { UseGuards } from '@nestjs/common';
import { PageInfo } from 'src/types/page-info.type';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { League } from '../league/league.model';
import { Location } from '../location/location.model';
import { User } from '../user/user.model';
import { CreateEventInput, UpdateEventInput } from './event.input';
import { Event, EventDocument } from './event.model';
import { EventService } from './event.service';

@ObjectType()
export class EventEdge {
  @Field(() => Event)
  node: Event;
}

@ObjectType()
export class EventConnection {
  @Field(() => [EventEdge])
  edges: EventEdge[];

  @Field(() => PageInfo)
  pageInfo: PageInfo;
}

@Resolver(() => Event)
export class EventResolver {
  constructor(private eventService: EventService) {}

  @Query(() => Event)
  async event(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.eventService.getById(_id);
  }

  @Query(() => EventConnection)
  async events(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return await this.eventService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Event)
  async createEvent(
    @Args('input') input: CreateEventInput,
    @Context() context,
  ) {
    return this.eventService.create({ ...input, createdBy: context.req.user });
  }

  @Mutation(() => Boolean)
  async deleteEvent(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    this.eventService.delete(_id);
    return true;
  }

  @Mutation(() => Event)
  async updateEvent(
    @Args('input') input: UpdateEventInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.eventService.update(input, id);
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
}
