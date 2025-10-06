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
import { ConfigService } from '@nestjs/config';
import { createImageResolver } from 'src/modules/common/image-resolver.mixin';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { User } from '../user/user.model';
import {
  CreateReppinInput,
  ReppinFilterInput,
  UpdateReppinInput,
} from './reppin.input';
import { Reppin, ReppinDocument } from './reppin.model';
import { ReppinService } from './reppin.service';

@ObjectType()
export class ReppinEdge extends EdgeType(Reppin) {}

@ObjectType()
export class ReppinConnection extends ConnectionType(ReppinEdge) {}

@Resolver(() => Reppin)
export class ReppinResolver {
  constructor(
    private readonly reppinService: ReppinService,
    private readonly configService: ConfigService,
  ) {}

  @Query(() => Reppin)
  reppin(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.reppinService.getById(_id);
  }

  @Query(() => ReppinConnection)
  reppins(@Args('filters', { nullable: true }) filters?: ReppinFilterInput) {
    return this.reppinService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Reppin)
  createReppin(
    @Args('input') input: CreateReppinInput,
    @Context() ctx: GraphQLContext,
  ) {
    const createdBy = ctx.req.user.id;
    return this.reppinService.create({ ...input, createdBy });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteReppin(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    return this.reppinService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Reppin)
  updateReppin(
    @Args('input') input: UpdateReppinInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.reppinService.update({ ...input, updatedBy }, id);
  }

  @Query(() => Reppin)
  getReppinBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.reppinService.getBySlug(slug);
  }

  @ResolveField(() => User)
  async createdBy(@Parent() reppin: ReppinDocument) {
    await reppin.populate({ path: 'createdBy', model: User.name });
    return reppin.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() reppin: ReppinDocument) {
    await reppin.populate({ path: 'updatedBy', model: User.name });
    return reppin.updatedBy ?? null;
  }

  @ResolveField(() => String, { nullable: true })
  image(@Parent() reppin: ReppinDocument) {
    return createImageResolver(this.configService).call(this, reppin);
  }
}
