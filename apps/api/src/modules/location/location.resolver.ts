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
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { User } from '../user/user.model';
import { CreateLocationInput, UpdateLocationInput } from './location.input';
import { Location, LocationDocument } from './location.model';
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
  async createLocation(
    @Args('input') input: CreateLocationInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.locationService.create({
      ...input,
      createdBy: ctx.req.user.id,
    });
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
    @Context() ctx: GraphQLContext,
  ) {
    return this.locationService.update(
      { ...input, updatedBy: ctx.req.user.id },
      id,
    );
  }

  @ResolveField(() => User)
  async createdBy(@Parent() location: LocationDocument) {
    await location.populate({ path: 'createdBy', model: User.name });
    return location.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() location: LocationDocument) {
    await location.populate({ path: 'updatedBy', model: User.name });
    return location.updatedBy ?? null;
  }
}
