import {
  Args,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { Event, EventDocument } from './event.model';
import { EventService } from './event.service';
import {
  CreateEventInput,
  ListEventInput,
  UpdateEventInput,
} from './event.input';
import { Location } from '../location/location.model';
import { League } from '../league/league.model';

@Resolver(() => Event)
export class EventResolver {
  constructor(private eventService: EventService) {}

  @Query(() => Event)
  async event(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.eventService.getById(_id);
  }

  @Query(() => [Event])
  async events(@Args('filters', { nullable: true }) filters?: ListEventInput) {
    return this.eventService.list(filters);
  }

  @Mutation(() => Event)
  async createEvent(@Args('input') input: CreateEventInput) {
    return this.eventService.create(input);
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

    if (event.location) {
      return event.location[0];
    } else {
      return [];
    }
  }

  @ResolveField(() => League)
  async league(@Parent() event: EventDocument) {
    await event.populate({ path: 'league', model: League.name });

    if (event.league) {
      return event.league[0];
    } else {
      return [];
    }
  }
}
