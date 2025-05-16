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
import { PROVINCES } from 'src/constants/province';
import { REGIONS } from 'src/constants/regions';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { ForbiddenError, ResourceInUseError } from 'src/types/errors';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { EventService } from '../event/event.service';
import { S3Service } from '../s3/s3.service';
import { User } from '../user/user.model';
import { CreateLocationInput, UpdateLocationInput } from './location.input';
import { Location, LocationDocument, Province, Region } from './location.model';
import { LocationService } from './location.service';

@ObjectType()
export class LocationEdge extends EdgeType(Location) {}

@ObjectType()
export class LocationConnection extends ConnectionType(LocationEdge) {}

@Resolver(() => Location)
export class LocationResolver {
  constructor(
    private readonly locationService: LocationService,
    private readonly eventService: EventService,
    private readonly s3Service: S3Service,
  ) {}

  @Query(() => Location)
  async location(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.locationService.getById(_id);
  }

  @Query(() => Location)
  async locationBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.locationService.getBySlug(slug);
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
    @Context() ctx: GraphQLContext,
  ) {
    if (ctx.req.user.role === 'superadmin') {
      const location = await this.locationService.getById(_id, ['image']);
      const locationHasEvent = await this.eventService.locationHasEvent(_id);

      if (locationHasEvent) {
        throw new ResourceInUseError('Location is associated with an event');
      }

      const data = await this.locationService.delete(_id);
      await this.s3Service.deleteFile('location', location.image);
      return Boolean(data.deletedCount);
    }

    throw new ForbiddenError(
      'You do not have permission to delete this location',
    );
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Location)
  updateLocation(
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

  @Query(() => [Province])
  async provinces() {
    return Object.values(PROVINCES).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }

  @Query(() => [Region])
  async regions() {
    return Object.values(REGIONS).sort((a, b) => a.name.localeCompare(b.name));
  }
}
