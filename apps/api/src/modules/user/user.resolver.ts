import { UseGuards } from '@nestjs/common';
import { Args, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User } from './user.model';
import { UserService } from './user.service';

@ObjectType()
export class UserEdge extends EdgeType(User) {}

@ObjectType()
export class UserConnection extends ConnectionType(UserEdge) {}

@Resolver(() => User)
export class UserResolver {
  constructor(private userService: UserService) {}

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
  async createUser(@Args('input') input: CreateUserInput) {
    return this.userService.create(input);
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
  ) {
    return this.userService.update(input, id);
  }
}
