import {
  Args,
  Field,
  Int,
  Mutation,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { FilterInput } from 'src/types/filter.type';
import { League } from '../league/league.model';
import { Location } from '../location/location.model';
import { CreateEventInput, UpdateEventInput } from './event.input';
import { Event, EventDocument } from './event.model';
import { EventService } from './event.service';

@ObjectType()
class Events {
  @Field(() => [Event])
  data: Event[];

  @Field(() => Int)
  totalCount: number;

  @Field(() => Int)
  totalPages: number;

  @Field(() => Int)
  currentPage: number;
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

  @Query(() => Events)
  async events(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return await this.eventService.list(filters);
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
