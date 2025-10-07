import { Optional, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Args,
  Context,
  Field,
  Mutation,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { createImageResolver } from 'src/modules/common/image-resolver.mixin';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { RoleService } from '../common/role/role.service';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User, UserDocument } from './user.model';
import { UserService } from './user.service';

@ObjectType()
export class UserEdge extends EdgeType(User) {}

@ObjectType()
export class UserConnection extends ConnectionType(UserEdge) {}

@ObjectType()
export class UserRoleResponse {
  @Field(() => String)
  role: string;
}

@Resolver(() => User)
export class UserResolver {
  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
    @Optional() private readonly roleService?: RoleService,
  ) {}

  @UseGuards(GraphQLAuthGuard)
  @Query(() => User)
  async user(@Args('id', { type: () => String }) _id: string) {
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
    @Args('id', { type: () => String }) _id: string,
    @Context() ctx: GraphQLContext,
  ) {
    return this.userService.delete(_id, ctx.req.user.email, ctx.req.user.id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => User)
  async updateUser(
    @Args('input') input: UpdateUserInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.userService.update({ ...input, updatedBy }, id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Query(() => UserRoleResponse)
  async getUserRole(
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    const userRole = await this.roleService.getUserRoleByEmail(
      ctx.req.user.email,
    );
    return { role: userRole };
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

  @ResolveField(() => String, { nullable: true })
  image(@Parent() user: UserDocument) {
    return createImageResolver(this.configService).call(this, user);
  }
}
