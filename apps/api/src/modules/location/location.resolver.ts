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
import { CITIES } from 'src/constants/cities';
import { PROVINCES } from 'src/constants/province';
import { REGIONS } from 'src/constants/regions';
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { createImageResolver } from 'src/mixins/image-resolver.mixin';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { User } from '../user/user.model';
import {
  CreateLocationInput,
  LocationFilterInput,
  UpdateLocationInput,
} from './location.input';
import {
  City,
  Location,
  LocationDocument,
  Province,
  Region,
} from './location.model';
import { LocationService } from './location.service';

@ObjectType()
export class LocationEdge extends EdgeType(Location) {}

@ObjectType()
export class LocationConnection extends ConnectionType(LocationEdge) {}

@Resolver(() => Location)
export class LocationResolver {
  constructor(
    private readonly locationService: LocationService,
    private readonly configService: ConfigService,
  ) {}

  @Query(() => Location)
  location(@Args('_id', { type: () => String }) _id: string) {
    return this.locationService.getById(_id);
  }

  @Query(() => Location)
  locationBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.locationService.getBySlug(slug);
  }

  @Query(() => LocationConnection)
  locations(
    @Args('filters', { nullable: true }) filters?: LocationFilterInput,
  ) {
    return this.locationService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Location)
  createLocation(
    @Args('input') input: CreateLocationInput,
    @Context() ctx: GraphQLContext,
  ) {
    const createdBy = ctx.req.user.id;
    return this.locationService.create({ ...input, createdBy });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteLocation(
    @Args('id', { type: () => String }) _id: string,
    @Context() ctx: GraphQLContext,
  ): Promise<boolean> {
    return this.locationService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Location)
  updateLocation(
    @Args('input') input: UpdateLocationInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = input.updatedBy ?? ctx.req.user.id;
    return this.locationService.update({ ...input, updatedBy }, id);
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

  @Query(() => [City])
  async cities() {
    return Object.values(CITIES).sort((a, b) => a.name.localeCompare(b.name));
  }

  @ResolveField(() => String, { nullable: true })
  image(@Parent() location: LocationDocument) {
    return createImageResolver(this.configService).call(this, location);
  }

  @ResolveField(() => Boolean)
  isComplete(@Parent() location: LocationDocument) {
    return location.isComplete ?? false;
  }
}
