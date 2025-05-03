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
import {
  FileOperationError,
  ForbiddenError,
  ResourceInUseError,
} from 'src/types/errors';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { EventService } from '../event/event.service';
import { FileUploadService } from '../file-upload/file-upload.service';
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
  constructor(
    private readonly locationService: LocationService,
    private readonly fileUploadService: FileUploadService,
    private readonly eventService: EventService,
  ) {}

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
    @Context() ctx: GraphQLContext,
  ) {
    if (ctx.req.user.role === 'superadmin') {
      const location = await this.locationService.getById(_id);

      const events = await this.eventService.list({
        queryField: 'location',
        searchText: _id.toString(),
      });
      if (events.edges.length > 0) {
        throw new ResourceInUseError(
          'Cannot delete location as it is being referenced by one or more events',
        );
      }

      if (location?.image) {
        const imageUrl = location.image;
        const filename = imageUrl.split('/').pop();

        if (filename) {
          try {
            await this.fileUploadService.deleteFile('location', filename);
          } catch (error) {
            throw new FileOperationError(
              `Failed to delete image from S3: ${error.message}`,
            );
          }
        }
      }

      const data = await this.locationService.delete(_id);
      return Boolean(data.deletedCount);
    }

    throw new ForbiddenError(
      'You do not have permission to delete this location',
    );
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Location)
  async updateLocation(
    @Args('input') input: UpdateLocationInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const currentLocation = await this.locationService.getById(id);

    if (
      currentLocation?.image &&
      (input.image === null || input.image !== currentLocation.image)
    ) {
      const imageUrl = currentLocation.image;
      const filename = imageUrl.split('/').pop();

      if (filename) {
        try {
          await this.fileUploadService.deleteFile('location', filename);
        } catch (error) {
          throw new FileOperationError(
            `Failed to delete old image from S3: ${error.message}`,
          );
        }
      }
    }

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
