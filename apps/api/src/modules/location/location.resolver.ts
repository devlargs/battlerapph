import { Args, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

import { UseGuards } from '@nestjs/common';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { CreateLocationInput, UpdateLocationInput } from './location.input';
import { Location } from './location.model';
import { LocationService } from './location.service';

@ObjectType()
export class LocationEdge extends EdgeType(Location) {}

@ObjectType()
export class LocationConnection extends ConnectionType(LocationEdge) {}

@Resolver(() => Location)
export class LocationResolver {
  constructor(private locationService: LocationService) {}

  @Query(() => Location)
  async location(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.locationService.getById(_id);
  }

  @Query(() => LocationConnection)
  async locations(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return this.locationService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Location)
  async createLocation(@Args('input') input: CreateLocationInput) {
    return this.locationService.create(input);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteLocation(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    this.locationService.delete(_id);
    return true;
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Location)
  async updateLocation(
    @Args('input') input: UpdateLocationInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
  ) {
    return this.locationService.update(input, id);
  }
}
