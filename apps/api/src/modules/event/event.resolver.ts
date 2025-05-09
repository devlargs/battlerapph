import { Inject, UseGuards } from '@nestjs/common';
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
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection, Schema as MongooseSchema } from 'mongoose';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import {
  FileOperationError,
  ForbiddenError,
  ResourceInUseError,
} from 'src/types/errors';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { BattleService } from '../battle/battle.service';
import { FileUploadService } from '../file-upload/file-upload.service';
import { League } from '../league/league.model';
import { Location } from '../location/location.model';
import { User } from '../user/user.model';
import { CreateEventInput, UpdateEventInput } from './event.input';
import { Event, EventDocument } from './event.model';
import { EventService } from './event.service';

@ObjectType()
export class EventEdge extends EdgeType(Event) {}

@ObjectType()
export class EventConnection extends ConnectionType(EventEdge) {}

@Resolver(() => Event)
export class EventResolver {
  constructor(
    private eventService: EventService,
    private fileUploadService: FileUploadService,
    private battleService: BattleService,
    @Inject(getConnectionToken()) private connection: Connection,
  ) {}

  @Query(() => Event)
  async event(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.eventService.getById(_id.toString());
  }

  @Query(() => EventConnection)
  async events(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return await this.eventService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Event)
  async createEvent(
    @Args('input') input: CreateEventInput,
    @Context() ctx: GraphQLContext,
  ) {
    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const event = await this.eventService.create(
        {
          ...input,
          createdBy: ctx.req.user.id,
        },
        session,
      );

      await session.commitTransaction();
      return event;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteEvent(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    if (ctx.req.user.role !== 'superadmin') {
      throw new ForbiddenError(
        'You do not have permission to delete this event',
      );
    }

    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const eventHasBattle = await this.battleService.eventHasBattle(_id);

      if (eventHasBattle) {
        throw new ResourceInUseError('Event is associated with a battle');
      }

      const event = await this.eventService.getById(
        _id.toString(),
        ['image'],
        session,
      );

      if (event?.image) {
        const imageUrl = event.image;
        const filename = imageUrl.split('/').pop();
        if (filename) {
          try {
            await this.fileUploadService.deleteFile('event', filename);
          } catch (error) {
            throw new FileOperationError(
              `Failed to delete image from S3: ${error.message}`,
            );
          }
        }
      }

      const data = await this.eventService.delete(_id, session);
      await session.commitTransaction();
      return Boolean(data.deletedCount);
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Event)
  async updateEvent(
    @Args('input') input: UpdateEventInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const event = await this.eventService.getById(
        id.toString(),
        ['image'],
        session,
      );

      if (event?.image) {
        const imageUrl = event.image;
        const filename = imageUrl.split('/').pop();
        if (filename) {
          try {
            await this.fileUploadService.deleteFile('event', filename);
          } catch (error) {
            throw new FileOperationError(
              `Failed to delete image from S3: ${error.message}`,
            );
          }
        }
      }

      const updatedEvent = await this.eventService.update(
        { ...input, updatedBy: ctx.req.user.id },
        id,
        session,
      );

      await session.commitTransaction();
      return updatedEvent;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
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
}
