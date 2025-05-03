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
import { BattleService } from '../battle/battle.service';
import { FileUploadService } from '../file-upload/file-upload.service';
import { User } from '../user/user.model';
import { CreateEmceeInput, UpdateEmceeInput } from './emcee.input';
import { Emcee, EmceeDocument } from './emcee.model';
import { EmceeService } from './emcee.service';

@ObjectType()
export class EmceeEdge extends EdgeType(Emcee) {}

@ObjectType()
export class EmceeConnection extends ConnectionType(EmceeEdge) {}

@Resolver(() => Emcee)
export class EmceeResolver {
  constructor(
    private readonly emceeService: EmceeService,
    private readonly fileUploadService: FileUploadService,
    private readonly battleService: BattleService,
  ) {}

  @Query(() => Emcee)
  async emcee(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.emceeService.getById(_id);
  }

  @Query(() => EmceeConnection)
  async emcees(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return this.emceeService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Emcee)
  async createEmcee(
    @Args('input') input: CreateEmceeInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.emceeService.create({
      ...input,
      createdBy: ctx.req.user.id,
    });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteEmcee(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    if (ctx.req.user.role === 'superadmin') {
      const battle = await this.battleService.list({
        queryField: 'emcees',
        searchText: `${_id}`,
      });

      if (battle.edges.length > 0) {
        throw new ResourceInUseError('Emcee is associated with a battle');
      }

      const emcee = await this.emceeService.getById(_id);

      if (emcee?.image) {
        const imageUrl = emcee.image;
        const filename = imageUrl.split('/').pop();

        if (filename) {
          try {
            await this.fileUploadService.deleteFile('emcee', filename);
          } catch (error) {
            throw new FileOperationError(
              `Failed to delete image from S3: ${error.message}`,
            );
          }
        }
      }

      const data = await this.emceeService.delete(_id);
      return Boolean(data.deletedCount);
    }

    throw new ForbiddenError('You do not have permission to delete this emcee');
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Emcee)
  async updateEmcee(
    @Args('input') input: UpdateEmceeInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const currentEmcee = await this.emceeService.getById(id);

    if (
      currentEmcee?.image &&
      (input.image === null || input.image !== currentEmcee.image)
    ) {
      const imageUrl = currentEmcee.image;
      const filename = imageUrl.split('/').pop();

      if (filename) {
        try {
          await this.fileUploadService.deleteFile('emcee', filename);
        } catch (error) {
          throw new FileOperationError(
            `Failed to delete old image from S3: ${error.message}`,
          );
        }
      }
    }

    return this.emceeService.update(
      { ...input, updatedBy: ctx.req.user.id },
      id,
    );
  }

  @ResolveField(() => User)
  async createdBy(@Parent() emcee: EmceeDocument) {
    await emcee.populate({ path: 'createdBy', model: User.name });
    return emcee.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() emcee: EmceeDocument) {
    await emcee.populate({ path: 'updatedBy', model: User.name });
    return emcee.updatedBy ?? null;
  }
}
