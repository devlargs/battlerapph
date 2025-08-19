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
  constructor(private readonly userService: UserService) {}

  @UseGuards(GraphQLAuthGuard)
  @Query(() => User)
  user(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.userService.getById(_id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Query(() => UserConnection)
  users(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return this.userService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => User)
  createUser(
    @Args('input') input: CreateUserInput,
    @Context() ctx: GraphQLContext,
  ) {
    const createdBy = ctx.req.user.id;
    return this.userService.create({ ...input, createdBy });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteUser(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    return this.userService.delete(_id, ctx.req.user.email, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => User)
  async updateUser(
    @Args('input') input: UpdateUserInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.userService.update({ ...input, updatedBy }, id);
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
