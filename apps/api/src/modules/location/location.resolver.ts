import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { Location } from './location.model';
import { LocationService } from './location.service';
import {
  CreateLocationInput,
  ListLocationInput,
  UpdateLocationInput,
} from './location.input';

@Resolver(() => Location)
export class LocationResolver {
  constructor(private locationService: LocationService) {}

  @Query(() => Location)
  async location(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.locationService.getById(_id);
  }

  @Query(() => [Location])
  async locations(
    @Args('filters', { nullable: true }) filters?: ListLocationInput,
  ) {
    return this.locationService.list(filters);
  }

  @Mutation(() => Location)
  async createLocation(@Args('input') input: CreateLocationInput) {
    return this.locationService.create(input);
  }

  @Mutation(() => Boolean)
  async deleteLocation(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    this.locationService.delete(_id);
    return true;
  }

  @Mutation(() => Location)
  async updateLocation(
    @Args('input') input: UpdateLocationInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.locationService.update(input, id);
  }
}
