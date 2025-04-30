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
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User, UserDocument } from './user.model';
import { UserService } from './user.service';

@ObjectType()
export class UserEdge extends EdgeType(User) {}

@ObjectType()
export class UserConnection extends ConnectionType(UserEdge) {}

@Resolver(() => User)
export class UserResolver {
  constructor(private userService: UserService) {}

  // TODO - create superadmin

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
  ) {
    try {
      const { deletedCount } = await this.userService.delete(_id);
      return Boolean(deletedCount);
    } catch (ex) {
      return false;
    }
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => User)
  async updateUser(
    @Args('input') input: UpdateUserInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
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
