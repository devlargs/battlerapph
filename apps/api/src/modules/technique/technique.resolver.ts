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
import { GraphQLAuthGuard } from 'src/guards/auth.guard';
import { ConnectionType, EdgeType } from 'src/types';
import { GraphQLContext } from 'src/types/context';
import { User } from '../user/user.model';
import {
  CreateTechniqueInput,
  TechniqueFilterInput,
  UpdateTechniqueInput,
} from './technique.input';
import { Technique, TechniqueDocument } from './technique.model';
import { TechniqueService } from './technique.service';

@ObjectType()
export class TechniqueEdge extends EdgeType(Technique) {}

@ObjectType()
export class TechniqueConnection extends ConnectionType(TechniqueEdge) {}

@Resolver(() => Technique)
export class TechniqueResolver {
  constructor(private readonly techniqueService: TechniqueService) {}

  @Query(() => Technique)
  technique(
    @Args('_id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
  ) {
    return this.techniqueService.getById(_id);
  }

  @Query(() => TechniqueConnection)
  techniques(
    @Args('filters', { nullable: true }) filters?: TechniqueFilterInput,
  ) {
    return this.techniqueService.list(filters);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Technique)
  createTechnique(
    @Args('input') input: CreateTechniqueInput,
    @Context() ctx: GraphQLContext,
  ) {
    const createdBy = ctx.req.user.id;
    return this.techniqueService.create({ ...input, createdBy });
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Boolean)
  deleteTechnique(
    @Args('id', { type: () => String }) _id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    return this.techniqueService.delete(_id, ctx.req.user.email);
  }

  @UseGuards(GraphQLAuthGuard)
  @Mutation(() => Technique)
  updateTechnique(
    @Args('input') input: UpdateTechniqueInput,
    @Args('id', { type: () => String }) id: MongooseSchema.Types.ObjectId,
    @Context() ctx: GraphQLContext,
  ) {
    const updatedBy = ctx.req.user.id;
    return this.techniqueService.update({ ...input, updatedBy }, id);
  }

  @Query(() => Technique)
  getTechniqueBySlug(@Args('slug', { type: () => String }) slug: string) {
    return this.techniqueService.getBySlug(slug);
  }

  @ResolveField(() => User)
  async createdBy(@Parent() technique: TechniqueDocument) {
    await technique.populate({ path: 'createdBy', model: User.name });
    return technique.createdBy ?? null;
  }

  @ResolveField(() => User, { nullable: true })
  async updatedBy(@Parent() technique: TechniqueDocument) {
    await technique.populate({ path: 'updatedBy', model: User.name });
    return technique.updatedBy ?? null;
  }
}
