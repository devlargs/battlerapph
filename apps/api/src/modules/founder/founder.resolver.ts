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
import { createImageResolver } from 'src/modules/common/image-resolver.mixin';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { GraphQLAuthGuard } from '../auth/auth.guard';
import { User } from '../user/user.model';
import {
  CreateFounderInput,
  FounderFilterInput,
  UpdateFounderInput,
} from './founder.input';
import { Founder, FounderDocument } from './founder.model';
import { FounderService } from './founder.service';

@ObjectType()
export class FounderEdge extends EdgeType(Founder) {}

@ObjectType()
export class FounderConnection extends ConnectionType(FounderEdge) {}

@Resolver(() => Founder)
export class FounderResolver {
  constructor(
    private readonly founderService: FounderService,
    private readonly configService: ConfigService,
  ) {}

  @Query(() => Founder)
  founder(@Args('_id', { type: () => String }) _id: string) {
    return this.founderService.getById(_id);
  }

  @Query(() => FounderConnection)
  founders(@Args('filters', { nullable: true }) filters?: FounderFilterInput) {
    return this.founderService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Founder)
  createFounder(
    @Args('input') input: CreateFounderInput,
    @Context() ctx: GraphQLContext,
  ) {
    return this.founderService.create({ ...input, createdBy: ctx.req.user.id });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteFounder(@Args('id', { type: () => String }) _id: string) {
    return this.founderService.delete(_id);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Founder)
  updateFounder(
    @Args('input') input: UpdateFounderInput,
    @Args('id', { type: () => String }) id: string,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.founderService.update({ ...input, updatedBy }, id);
  }

  @ResolveField(() => User)
  async createdBy(@Parent() founder: FounderDocument) {
    await founder.populate({ path: 'createdBy', model: User.name });
    return founder.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() founder: FounderDocument) {
    await founder.populate({ path: 'updatedBy', model: User.name });
    return founder.updatedBy ?? null;
  }

  @Query(() => Founder)
  getFounderBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.founderService.getBySlug(slug);
  }

  @ResolveField(() => String, { nullable: true })
  image(@Parent() founder: FounderDocument) {
    return createImageResolver(this.configService).call(this, founder);
  }
}
