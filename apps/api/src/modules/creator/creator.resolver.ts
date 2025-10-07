import { UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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
import { createImageResolver } from 'src/modules/common/image-resolver.mixin';
import { ConnectionType, EdgeType, FilterInput } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { User } from '../user/user.model';
import { CreateCreatorInput, UpdateCreatorInput } from './creator.input';
import { Creator, CreatorDocument } from './creator.model';
import { CreatorService } from './creator.service';

@ObjectType()
export class CreatorEdge extends EdgeType(Creator) {}

@ObjectType()
export class CreatorConnection extends ConnectionType(CreatorEdge) {}

@Resolver(() => Creator)
export class CreatorResolver {
  constructor(
    private readonly creatorService: CreatorService,
    private readonly configService: ConfigService,
  ) {}

  @UseGuards(GraphQLAuthGuard)
  @Query(() => Creator)
  creator(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.creatorService.getById(_id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Query(() => CreatorConnection)
  creators(@Args('filters', { nullable: true }) filters?: FilterInput) {
    return this.creatorService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Creator)
  createCreator(
    @Args('input') input: CreateCreatorInput,
    @Context() ctx: GraphQLContext,
  ) {
    const createdBy = ctx.req.user.id;
    return this.creatorService.create({ ...input, createdBy });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteCreator(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.creatorService.delete(_id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Creator)
  async updateCreator(
    @Args('input') input: UpdateCreatorInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.creatorService.update({ ...input, updatedBy }, id);
  }

  @ResolveField(() => User)
  async createdBy(@Parent() creator: CreatorDocument) {
    await creator.populate({ path: 'createdBy', model: User.name });
    return creator.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() creator: CreatorDocument) {
    await creator.populate({ path: 'updatedBy', model: User.name });
    return creator.updatedBy ?? null;
  }

  @ResolveField(() => String, { nullable: true })
  image(@Parent() creator: CreatorDocument) {
    return createImageResolver(this.configService).call(this, creator);
  }
}
