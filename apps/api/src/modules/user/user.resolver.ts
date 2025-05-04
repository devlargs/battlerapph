import { UseGuards } from '@nestjs/common';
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
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import {
  FileOperationError,
  ForbiddenError,
  ValidationError,
} from 'src/types/errors';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { FileUploadService } from '../file-upload/file-upload.service';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User, UserDocument } from './user.model';
import { UserService } from './user.service';

@ObjectType()
export class UserEdge extends EdgeType(User) {}

@ObjectType()
export class UserConnection extends ConnectionType(UserEdge) {}

@Resolver(() => User)
export class UserResolver {
  constructor(
    private readonly userService: UserService,
    private readonly fileUploadService: FileUploadService,
  ) {}

  @UseGuards(GraphQLAuthGuard)
  @Query(() => User)
  async user(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.userService.getById(_id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Query(() => UserConnection)
  async users(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return await this.userService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => User)
  async createUser(
    @Args('input') input: CreateUserInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.userService.create({
      ...input,
      createdBy: ctx.req.user.id,
    });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  async deleteUser(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    if (_id.toString() === ctx.req.user.id) {
      throw new ValidationError('You cannot delete your own account');
    }

    if (ctx.req.user.role === 'superadmin') {
      const user = await this.userService.getById(_id, ['image']);

      if (user?.image) {
        const imageUrl = user.image;
        const filename = imageUrl.split('/').pop();

        if (filename) {
          try {
            await this.fileUploadService.deleteFile('user', filename);
          } catch (error) {
            throw new FileOperationError(
              `Failed to delete image from S3: ${error.message}`,
            );
          }
        }
      }

      const { deletedCount } = await this.userService.delete(_id);
      return Boolean(deletedCount);
    }

    throw new ForbiddenError('You do not have permission to delete this user');
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => User)
  async updateUser(
    @Args('input') input: UpdateUserInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const currentUser = await this.userService.getById(id, ['image']);

    if (
      currentUser?.image &&
      (input.image === null || input.image !== currentUser.image)
    ) {
      const imageUrl = currentUser.image;
      const filename = imageUrl.split('/').pop();

      if (filename) {
        try {
          await this.fileUploadService.deleteFile('user', filename);
        } catch (error) {
          throw new FileOperationError(
            `Failed to delete old image from S3: ${error.message}`,
          );
        }
      }
    }

    return this.userService.update(
      { ...input, updatedBy: ctx.req.user.id },
      id,
    );
  }

  @ResolveField(() => User)
  async createdBy(@Parent() user: UserDocument) {
    await user.populate({ path: 'createdBy', model: User.name });
    return user.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() user: UserDocument) {
    await user.populate({ path: 'updatedBy', model: User.name });
    return user.updatedBy ?? null;
  }
}
